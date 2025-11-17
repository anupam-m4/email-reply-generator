package com.email.write;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

@Service
public class EmailGeneratorService {

    private final WebClient webClient;
    private final String apiKey;


    public EmailGeneratorService(
            WebClient.Builder webClientBuilder,
            @Value("${gemini.api.url}") String baseUrl,
            @Value("${gemini.api.key}") String geminiApiKey)
             {
        this.webClient = webClientBuilder.baseUrl(baseUrl).build();
        this.apiKey = geminiApiKey;
    }

    public String generateEmailReply(EmailRequest emailRequest) {


        //Build prompt----
        String promt = buildPrompt(emailRequest);

        //Prepare RAW json body
        String requestBody = String.format(("""
                
                {
                    "contents": [
                      {
                        "parts": [
                          {
                            "text": "%s"
                          }
                        ]
                      }
                    ]
                  }
                
                """),promt);

        //send request-----
        String response = webClient.post()
//                .uri("/v1beta/models/gemini-1.5-flash:generateContent")
                .uri("/v1beta/models/gemini-2.5-flash:generateContent")
                .header("x-goog-api-key", apiKey)
                .header("Content-Type", "application/json")
                .bodyValue(requestBody)
                .retrieve()
                .bodyToMono(String.class)
                .block();


        return  extractResponseContent(response);




        //Extract res-Don't extract till now




    }


    private String extractResponseContent(String response) {
        try {
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(response);

            // ✅ Corrected field name: "candidates" (plural)
            JsonNode candidates = root.path("candidates");
            if (!candidates.isArray() || candidates.isEmpty()) {
                // Helpful debugging info
                throw new RuntimeException("Unexpected Gemini API response: " + response);
            }

            return candidates.get(0)
                    .path("content")
                    .path("parts")
                    .get(0)
                    .path("text")
                    .asText();

        } catch (Exception e) {
            throw new RuntimeException("Failed to parse Gemini response: " + e.getMessage(), e);
        }
    }


//    private String buildPrompt(EmailRequest emailRequest) {
//        StringBuilder prompt = new StringBuilder();
//        prompt.append("Generate a professional email reply for the following email");
//        if(emailRequest.getTone() != null && !emailRequest.getTone().isEmpty())
//        {
//            prompt.append("Use a ").append(emailRequest.getTone()).append(" tone.");
//        }
//        prompt.append("original Email : \n").append(emailRequest.getEmailContent());
//        return prompt.toString();
//    }

    public String buildPrompt(EmailRequest emailRequest) {
        // 1. Define the base prompt with placeholders for tone and content.
        String basePrompt = "Generate a professional email reply for the following email%s. Original Email: \n%s";

        // 2. Handle the optional tone part separately.
        String toneModifier;
        if (emailRequest.getTone() != null && !emailRequest.getTone().isEmpty()) {
            // Includes the space before "Use a..."
            toneModifier = String.format(" Use a %s tone.", emailRequest.getTone());
        } else {
            toneModifier = ""; // No tone, injects an empty string.
        }

        // 3. Use String.format to combine the parts efficiently.
        return String.format(
                basePrompt,
                toneModifier,
                emailRequest.getEmailContent()
        );
    }




}
