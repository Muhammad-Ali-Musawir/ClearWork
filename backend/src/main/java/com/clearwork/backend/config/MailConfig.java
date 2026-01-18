package com.clearwork.backend.config;

import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

@Configuration
public class MailConfig {

    @Value("${spring.mail.host:}")
    private String host;

    @Value("${spring.mail.username:}")
    private String username;

    @Value("${spring.mail.password:}")
    private String password;

    @PostConstruct
    public void checkEmailConfiguration() {
        if (host == null || host.trim().isEmpty()) {
            System.out.println("\n" + "=".repeat(80));
            System.out.println("⚠️  WARNING: Email service is NOT configured!");
            System.out.println("=".repeat(80));
            System.out.println("Password reset emails will NOT be sent. Tokens will be logged to console instead.");
            System.out.println("\nTo enable email sending, set the following environment variables:");
            System.out.println("  SPRING_MAIL_HOST=smtp.gmail.com (or your SMTP server)");
            System.out.println("  SPRING_MAIL_PORT=587");
            System.out.println("  SPRING_MAIL_USERNAME=your-email@gmail.com");
            System.out.println("  SPRING_MAIL_PASSWORD=your-app-password");
            System.out.println("\nFor Gmail:");
            System.out.println("  1. Enable 2-Step Verification");
            System.out.println("  2. Generate an App Password: https://support.google.com/accounts/answer/185833");
            System.out.println("  3. Use the App Password (not your regular password)");
            System.out.println("=".repeat(80) + "\n");
        } else {
            System.out.println("\n✅ Email service configured:");
            System.out.println("   Host: " + host);
            System.out.println("   Username: " + username);
            System.out.println("   Password: " + (password == null || password.isEmpty() ? "NOT SET ⚠️" : "***"));
            if (password == null || password.isEmpty()) {
                System.out.println("   ⚠️  WARNING: Password is not set! Emails will fail to send.");
            }
        }
    }
}
