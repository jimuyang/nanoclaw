package main

import (
	"context"
	"fmt"
	"os"
	"time"

	"github.com/spf13/cobra"
)

func main() {
	root := &cobra.Command{
		Use:   "byteauth",
		Short: "字节内部平台鉴权工具",
	}

	root.AddCommand(
		newQRCmd(),
		newPollCmd(),
		newJWTCmd(),
		newStatusCmd(),
	)

	if err := root.Execute(); err != nil {
		os.Exit(1)
	}
}

func newQRCmd() *cobra.Command {
	var region string
	var urlOnly bool
	cmd := &cobra.Command{
		Use:   "qr",
		Short: "获取飞书扫码二维码（立即返回，之后执行 poll 等待扫码完成）",
		RunE: func(cmd *cobra.Command, args []string) error {
			return NewAuthManager().PrintQR(context.Background(), region, urlOnly)
		},
	}
	cmd.Flags().StringVarP(&region, "region", "r", "cn", "区域: cn / us / sg")
	cmd.Flags().BoolVar(&urlOnly, "url-only", false, "只输出登录 URL，不打印二维码图形")
	return cmd
}

func newPollCmd() *cobra.Command {
	var region string
	var timeout int
	cmd := &cobra.Command{
		Use:   "poll",
		Short: "轮询等待用户扫码完成登录",
		RunE: func(cmd *cobra.Command, args []string) error {
			ctx, cancel := context.WithTimeout(context.Background(), time.Duration(timeout)*time.Second)
			defer cancel()
			return NewAuthManager().Poll(ctx, region)
		},
	}
	cmd.Flags().StringVarP(&region, "region", "r", "cn", "区域: cn / us / sg")
	cmd.Flags().IntVarP(&timeout, "timeout", "t", 120, "等待超时秒数")
	return cmd
}

func newJWTCmd() *cobra.Command {
	var region string
	cmd := &cobra.Command{
		Use:   "jwt",
		Short: "获取 JWT Token（自动读取缓存或刷新）",
		RunE: func(cmd *cobra.Command, args []string) error {
			jwt, err := NewAuthManager().JWT(region)
			if err != nil {
				fmt.Fprintf(os.Stderr, "error: %v\n请先执行 byteauth qr && byteauth poll 完成登录\n", err)
				return err
			}
			fmt.Print(jwt)
			return nil
		},
	}
	cmd.Flags().StringVarP(&region, "region", "r", "cn", "区域: cn / us / sg")
	return cmd
}

func newStatusCmd() *cobra.Command {
	return &cobra.Command{
		Use:   "status",
		Short: "查看当前鉴权状态",
		RunE: func(cmd *cobra.Command, args []string) error {
			// Cookie file
			home, _ := os.UserHomeDir()
			cookiePath := home + "/.byteauth/cookies"
			if info, err := os.Stat(cookiePath); err == nil {
				fmt.Printf("Cookie 文件：%s (修改时间 %s)\n", cookiePath, info.ModTime().Format("2006-01-02 15:04:05"))
			} else {
				fmt.Println("Cookie 文件：不存在（需执行 byteauth qr）")
			}

			// JWT cache
			if c, ok := readJWTCacheRaw(); ok {
				remaining := c.Exp - time.Now().Unix()
				if remaining > 0 {
					fmt.Printf("JWT 缓存：有效，剩余 %d 分钟\n", remaining/60)
				} else {
					fmt.Println("JWT 缓存：已过期")
				}
			} else {
				fmt.Println("JWT 缓存：无")
			}

			// Pending login
			if _, err := loadPending(); err == nil {
				fmt.Println("待完成登录：存在（执行 byteauth poll 完成扫码）")
			}

			return nil
		},
	}
}
