package com.euphoria.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {
    
    private final JavaMailSender mailSender;
    
    @Value("${spring.mail.username}")
    private String fromEmail;
    
    @Value("${app.frontend.url}")
    private String frontendUrl;
    
    @Async
    public void sendOrderConfirmation(String toEmail, Long orderId) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Confirmación de pedido #" + orderId + " - Euphoria Underwear");
            message.setText(
                    "¡Gracias por tu compra!\n\n" +
                    "Tu pedido #" + orderId + " ha sido recibido y está siendo procesado.\n\n" +
                    "Podés ver el estado de tu pedido en: " + frontendUrl + "/orders/" + orderId + "\n\n" +
                    "Equipo Euphoria Underwear"
            );
            
            mailSender.send(message);
            log.info("Order confirmation email sent to: {}", toEmail);
        } catch (Exception e) {
            log.error("Error sending order confirmation email", e);
        }
    }
    
    @Async
    public void sendShippingNotification(String toEmail, Long orderId) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Tu pedido #" + orderId + " fue enviado - Euphoria Underwear");
            message.setText(
                    "¡Buenas noticias!\n\n" +
                    "Tu pedido #" + orderId + " ha sido enviado.\n\n" +
                    "Podés hacer seguimiento en: " + frontendUrl + "/orders/" + orderId + "\n\n" +
                    "Equipo Euphoria Underwear"
            );
            
            mailSender.send(message);
            log.info("Shipping notification email sent to: {}", toEmail);
        } catch (Exception e) {
            log.error("Error sending shipping notification email", e);
        }
    }
    
    @Async
    public void sendContactEmail(String name, String email, String subject, String message) {
        try {
            SimpleMailMessage mailMessage = new SimpleMailMessage();
            mailMessage.setFrom(fromEmail);
            mailMessage.setTo(fromEmail);
            mailMessage.setSubject("📬 Nuevo contacto: " + subject);
            mailMessage.setText(
                    "Nuevo mensaje desde el formulario de contacto\n" +
                    "===========================================\n\n" +
                    "Nombre: " + name + "\n" +
                    "Email: " + email + "\n" +
                    "Asunto: " + subject + "\n\n" +
                    "Mensaje:\n" + message
            );
            
            mailSender.send(mailMessage);
            log.info("Contact email received from: {} <{}>", name, email);
        } catch (Exception e) {
            log.error("Error sending contact email", e);
        }
    }
}