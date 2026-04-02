package main

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/go-resty/resty/v2"
	persistent "github.com/juju/persistent-cookiejar"
)

const (
	hostSSO          = "https://sso.bytedance.com"
	pathSSOToken     = "/dingtalk/token"
	pathSSOCheck     = "/dingtalk/check"
	pathSSOValidate  = "/dingtalk/validate"
	pathByteCloudJWT = "/auth/api/v1/jwt"
	pathByteCloudLogin = "/auth/api/v1/login"
	headerJWT        = "x-jwt-token"
	ssoPageKeyword   = "ByteDance SSO"
)

type AuthManager struct {
	cookieJarPath string
	client        *resty.Client
}

func NewAuthManager() *AuthManager {
	homeDir, _ := os.UserHomeDir()
	dir := filepath.Join(homeDir, ".byteauth")
	os.MkdirAll(dir, 0700)
	cookiePath := filepath.Join(dir, "cookies")

	jar, err := persistent.New(&persistent.Options{Filename: cookiePath})
	if err != nil {
		fmt.Fprintf(os.Stderr, "failed to create cookie jar: %v\n", err)
		os.Exit(1)
	}

	client := resty.New()
	client.SetCookieJar(jar)
	client.SetTimeout(30 * time.Second)

	return &AuthManager{
		cookieJarPath: cookiePath,
		client:        client,
	}
}

func (a *AuthManager) saveCookies() error {
	if jar, ok := a.client.GetClient().Jar.(*persistent.Jar); ok {
		return jar.Save()
	}
	return nil
}

// PendingLogin holds state between qr and poll commands.
type PendingLogin struct {
	Token    string `json:"token"`
	Business string `json:"business"`
	StartURL string `json:"start_url"`
}

type ssoTokenResp struct {
	Ret      int64  `json:"ret"`
	Token    string `json:"token"`
	Business string `json:"business"`
}

type ssoCheckResp struct {
	Ret int64 `json:"ret"`
}

type byteCloudResp struct {
	Code  int    `json:"code"`
	Error string `json:"error"`
}

// PrintQR fetches a new SSO token, prints the QR code, and saves pending state.
// It returns immediately after printing — poll separately.
// If urlOnly is true, only the URL is printed (no QR code graphic).
func (a *AuthManager) PrintQR(ctx context.Context, region string, urlOnly bool) error {
	startURL := byteCloudHost(region) + pathByteCloudLogin

	// If already logged in, skip SSO entirely
	if jwt, err := a.fetchJWT(region); err == nil {
		fmt.Println("Already logged in.")
		fmt.Println(jwt)
		return nil
	}

	needSSO, err := a.checkNeedsSSO(startURL)
	if err != nil {
		return fmt.Errorf("check login status: %w", err)
	}
	if !needSSO {
		// Cookie valid but JWT failed — unusual, just continue
		fmt.Fprintln(os.Stderr, "warning: cookies present but JWT unavailable")
	}

	resp, err := a.client.R().Post(hostSSO + pathSSOToken)
	if err != nil {
		return fmt.Errorf("get SSO token: %w", err)
	}

	var tok ssoTokenResp
	if err := json.Unmarshal(resp.Body(), &tok); err != nil {
		return fmt.Errorf("parse SSO token response: %w", err)
	}
	if tok.Ret != 0 {
		return fmt.Errorf("SSO token error: ret=%d", tok.Ret)
	}

	qrURL := buildValidateURL(tok.Token, tok.Business)
	if urlOnly {
		fmt.Println(qrURL)
	} else {
		fmt.Printf("请用飞书 App 扫码登录：\n\n")
		PrintQRCode(qrURL)
		fmt.Printf("\nURL: %s\n", qrURL)
		fmt.Println("\n扫码完成后执行：byteauth poll")
	}

	// 必须在退出前落盘 cookie，否则 poll 启动新进程时拿不到 SSO session cookie
	// 导致 check 接口立即返回 ret=2（Cookie 未正确携带）
	if err := a.saveCookies(); err != nil {
		return fmt.Errorf("save cookies after token: %w", err)
	}

	pending := PendingLogin{
		Token:    tok.Token,
		Business: tok.Business,
		StartURL: startURL,
	}
	return savePending(pending)
}

// Poll waits for the user to scan the QR code and completes the login.
func (a *AuthManager) Poll(ctx context.Context, region string) error {
	pending, err := loadPending()
	if err != nil {
		return fmt.Errorf("no pending login found, run 'byteauth qr' first: %w", err)
	}

	fmt.Println("等待扫码...")
	for {
		select {
		case <-ctx.Done():
			return ctx.Err()
		case <-time.After(time.Second):
		}

		resp, err := a.client.R().
			SetQueryParam("business", pending.Business).
			SetQueryParam("token", pending.Token).
			Get(hostSSO + pathSSOCheck)
		if err != nil {
			return fmt.Errorf("check SSO status: %w", err)
		}

		var check ssoCheckResp
		if err := json.Unmarshal(resp.Body(), &check); err != nil {
			return fmt.Errorf("parse check response: %w", err)
		}

		switch check.Ret {
		case 0:
			fmt.Print(".")
			continue
		case 1:
			fmt.Println("\n扫码成功，正在建立会话...")
			if _, err := a.checkNeedsSSO(pending.StartURL); err != nil {
				return fmt.Errorf("establish session: %w", err)
			}
			if err := a.saveCookies(); err != nil {
				return fmt.Errorf("save cookies: %w", err)
			}
			deletePending()

			jwt, err := a.fetchJWT(region)
			if err != nil {
				return fmt.Errorf("get JWT after login: %w", err)
			}
			if err := saveJWTCache(jwt); err != nil {
				return fmt.Errorf("cache JWT: %w", err)
			}
			fmt.Println("登录成功！")
			return nil
		case 2:
			deletePending()
			return fmt.Errorf("二维码已过期，请重新执行 'byteauth qr'")
		default:
			return fmt.Errorf("unknown SSO check code: %d", check.Ret)
		}
	}
}

// JWT returns a valid JWT, using cache when possible.
func (a *AuthManager) JWT(region string) (string, error) {
	if cached, ok := loadJWTCache(); ok {
		return cached, nil
	}

	jwt, err := a.fetchJWT(region)
	if err != nil {
		return "", err
	}
	_ = saveJWTCache(jwt)
	return jwt, nil
}

func (a *AuthManager) fetchJWT(region string) (string, error) {
	resp, err := a.client.R().Get(byteCloudHost(region) + pathByteCloudJWT)
	if err != nil {
		return "", fmt.Errorf("request JWT: %w", err)
	}
	if resp.StatusCode() == http.StatusUnauthorized {
		return "", fmt.Errorf("unauthorized - please run 'byteauth qr' first")
	}
	if resp.StatusCode() != http.StatusOK {
		return "", fmt.Errorf("HTTP %d: %s", resp.StatusCode(), resp.String())
	}

	var body byteCloudResp
	if err := json.Unmarshal(resp.Body(), &body); err != nil {
		return "", fmt.Errorf("parse JWT response: %w", err)
	}
	if body.Code != 0 {
		return "", fmt.Errorf("API error (code %d): %s", body.Code, body.Error)
	}

	jwt := resp.Header().Get(headerJWT)
	if jwt == "" {
		return "", fmt.Errorf("JWT header missing in response")
	}
	return jwt, nil
}

func (a *AuthManager) checkNeedsSSO(startURL string) (bool, error) {
	resp, err := a.client.R().Get(startURL)
	if err != nil {
		return false, err
	}
	return strings.Contains(string(resp.Body()), ssoPageKeyword), nil
}

func buildValidateURL(token, business string) string {
	u, _ := url.Parse(hostSSO + pathSSOValidate)
	q := u.Query()
	q.Set("token", token)
	q.Set("business", business)
	u.RawQuery = q.Encode()
	return u.String()
}

func byteCloudHost(region string) string {
	switch region {
	case "us":
		return "https://console.volcengine.com"
	case "sg":
		return "https://console.volces.com"
	default:
		return "https://cloud.bytedance.net"
	}
}
