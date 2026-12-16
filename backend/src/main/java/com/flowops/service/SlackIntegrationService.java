package com.flowops.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

@Service
@RequiredArgsConstructor
@Slf4j
public class SlackIntegrationService {

    private final RestTemplate restTemplate = createRestTemplate();
    private final ObjectMapper objectMapper;

    private static RestTemplate createRestTemplate() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(5000);
        factory.setReadTimeout(5000);
        return new RestTemplate(factory);
    }

    /**
     * Sends an async message to a Slack Webhook URL.
     */
    public void sendMessage(String webhookUrl, String message) {
        if (webhookUrl == null || webhookUrl.trim().isEmpty()) {
            return; // Integration not configured
        }

        CompletableFuture.runAsync(() -> {
            try {
                HttpHeaders headers = new HttpHeaders();
                headers.setContentType(MediaType.APPLICATION_JSON);

                Map<String, String> payload = new HashMap<>();
                payload.put("text", message);

                String jsonPayload = objectMapper.writeValueAsString(payload);
                HttpEntity<String> request = new HttpEntity<>(jsonPayload, headers);

                restTemplate.postForEntity(webhookUrl, request, String.class);
                log.info("Successfully sent Slack notification.");
            } catch (Exception e) {
                log.error("Failed to send Slack notification", e);
            }
        });
    }
}
