package main

import (
	"encoding/base64"
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"time"
)

func stateDir() string {
	home, _ := os.UserHomeDir()
	return filepath.Join(home, ".byteauth")
}

func pendingPath() string { return filepath.Join(stateDir(), "pending.json") }
func jwtCachePath() string { return filepath.Join(stateDir(), "jwt_cache.json") }

// --- pending login state ---

func savePending(p PendingLogin) error {
	b, err := json.Marshal(p)
	if err != nil {
		return fmt.Errorf("marshal pending: %w", err)
	}
	return os.WriteFile(pendingPath(), b, 0600)
}

func loadPending() (PendingLogin, error) {
	b, err := os.ReadFile(pendingPath())
	if err != nil {
		return PendingLogin{}, err
	}
	var p PendingLogin
	return p, json.Unmarshal(b, &p)
}

func deletePending() { os.Remove(pendingPath()) }

// --- JWT cache ---

type jwtCache struct {
	Token string `json:"token"`
	Exp   int64  `json:"exp"`
}

func saveJWTCache(token string) error {
	exp := parseJWTExp(token)
	b, err := json.Marshal(jwtCache{Token: token, Exp: exp})
	if err != nil {
		return fmt.Errorf("marshal JWT cache: %w", err)
	}
	return os.WriteFile(jwtCachePath(), b, 0600)
}

// loadJWTCache returns the cached token if it has more than 5 minutes remaining.
func loadJWTCache() (string, bool) {
	b, err := os.ReadFile(jwtCachePath())
	if err != nil {
		return "", false
	}
	var c jwtCache
	if err := json.Unmarshal(b, &c); err != nil {
		return "", false
	}
	if c.Exp == 0 || time.Now().Unix()+300 >= c.Exp {
		return "", false
	}
	return c.Token, true
}

func deleteJWTCache() { os.Remove(jwtCachePath()) }

func readJWTCacheRaw() (jwtCache, bool) {
	b, err := os.ReadFile(jwtCachePath())
	if err != nil {
		return jwtCache{}, false
	}
	var c jwtCache
	if err := json.Unmarshal(b, &c); err != nil {
		return jwtCache{}, false
	}
	return c, true
}

// parseJWTExp decodes the JWT payload and returns the exp claim.
func parseJWTExp(token string) int64 {
	parts := strings.Split(token, ".")
	if len(parts) < 2 {
		return 0
	}
	payload := parts[1]
	// Fix base64 padding
	switch len(payload) % 4 {
	case 2:
		payload += "=="
	case 3:
		payload += "="
	}
	b, err := base64.URLEncoding.DecodeString(payload)
	if err != nil {
		return 0
	}
	var claims map[string]any
	if err := json.Unmarshal(b, &claims); err != nil {
		return 0
	}
	switch v := claims["exp"].(type) {
	case float64:
		return int64(v)
	}
	return 0
}
