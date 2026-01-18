package com.clearwork.backend.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired(required = false)
    private JavaMailSender mailSender;

    public void sendWelcomeEmail(String toEmail, String userName) {
        if (mailSender == null) {
            // If email is not configured, just log (for development)
            System.out.println("=== WELCOME EMAIL (Email not configured) ===");
            System.out.println("To: " + toEmail);
            System.out.println("Subject: Welcome to ClearWork!");
            System.out.println("Body: Welcome " + userName + "! Thank you for joining ClearWork...");
            return;
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(toEmail);
            message.setSubject("Welcome to ClearWork!");
            message.setText(
                "Dear " + userName + ",\n\n" +
                "Welcome to ClearWork - Your Privacy-First Workload Guardian!\n\n" +
                "We're excited to have you on board. ClearWork helps you:\n" +
                "• Track your meeting hours and workload balance\n" +
                "• Monitor after-hours work patterns\n" +
                "• Receive smart nudges for better work-life balance\n" +
                "• Maintain complete privacy - all data stays on your device\n\n" +
                "Your account has been successfully created. You can now start tracking your workload and receiving personalized insights.\n\n" +
                "If you have any questions, please don't hesitate to reach out through the Help & Support section in the app.\n\n" +
                "Best regards,\n" +
                "The ClearWork Team"
            );
            message.setFrom("noreply@clearwork.app");
            
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Failed to send welcome email: " + e.getMessage());
            // Don't throw - email failure shouldn't block signup
        }
    }

    public void sendPasswordResetEmail(String toEmail, String resetToken) throws Exception {
        if (mailSender == null) {
            // If email is not configured, log prominently (for development)
            System.err.println("\n" + "=".repeat(80));
            System.err.println("=== PASSWORD RESET EMAIL (Email not configured - Development Mode) ===");
            System.err.println("=".repeat(80));
            System.err.println("To: " + toEmail);
            System.err.println("Subject: Reset Your ClearWork Password");
            System.err.println("\nReset Token: " + resetToken);
            System.err.println("\nReset link: http://localhost:3000/reset-password?token=" + resetToken);
            System.err.println("\nEmail Body:");
            System.err.println("Dear ClearWork User,");
            System.err.println("You requested to reset your password. Please use the following reset token:");
            System.err.println("Token: " + resetToken);
            System.err.println("This token will expire in 1 hour.");
            System.err.println("=".repeat(80) + "\n");
            throw new Exception("Email service is not configured. Please configure SMTP settings in application.properties or set environment variables (SPRING_MAIL_HOST, SPRING_MAIL_USERNAME, SPRING_MAIL_PASSWORD). Check console for reset token: " + resetToken);
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(toEmail);
            message.setSubject("Reset Your ClearWork Password");
            message.setText(
                "Dear ClearWork User,\n\n" +
                "You requested to reset your password. Please use the following reset token:\n\n" +
                "Token: " + resetToken + "\n\n" +
                "Or click this link to reset your password:\n" +
                "http://localhost:3000/reset-password?token=" + resetToken + "\n\n" +
                "This token will expire in 1 hour.\n\n" +
                "If you did not request this password reset, please ignore this email.\n\n" +
                "Best regards,\n" +
                "The ClearWork Team"
            );
            message.setFrom("noreply@clearwork.app");
            
            mailSender.send(message);
            System.out.println("Password reset email sent successfully to: " + toEmail);
        } catch (Exception e) {
            System.err.println("Failed to send password reset email to " + toEmail + ": " + e.getMessage());
            e.printStackTrace();
            throw new Exception("Failed to send password reset email: " + e.getMessage() + ". Please check your email configuration.", e);
        }
    }
}

