package org.eclipse.jakarta.hello;

import jakarta.json.*;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

public class LLMClient {

    private static final String API_KEY = "********************************"; // Replace with your Groq API key

    // Groq Chat Completions endpoint
    private static final String ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";

    private final HttpClient httpClient = HttpClient.newHttpClient();

    public String translateToDarija(String englishText) throws Exception {

    	JsonObject requestBody = Json.createObjectBuilder()
    			.add("model", "llama-3.3-70b-versatile")
    		    .add("messages", Json.createArrayBuilder()
    		        .add(Json.createObjectBuilder()
    		            .add("role", "system")
    		            .add("content",
    		                "You are a professional translator specialized in Moroccan Arabic (Darija). " +
    		                "You always translate into authentic, natural Darija. " +
    		                "Write ONLY in Arabic script (no Latin transcription). " +
    		                "Do NOT use Modern Standard Arabic (Fus7a). " +
    		                "Use expressions common in Morocco."
    		            )
    		        )
    		        .add(Json.createObjectBuilder()
    		            .add("role", "user")
    		            .add("content",
    		                "Translate to Moroccan Darija. ONLY the translation:\n\n" + englishText
    		            )
    		        )
    		    )
    		    .build();


        HttpRequest request = HttpRequest.newBuilder()
            .uri(URI.create(ENDPOINT))
            .header("Content-Type", "application/json")
            .header("Authorization", "Bearer " + API_KEY)
            .POST(HttpRequest.BodyPublishers.ofString(requestBody.toString()))
            .build();

        HttpResponse<String> response =
            httpClient.send(request, HttpResponse.BodyHandlers.ofString());

        if (response.body() == null || response.body().isEmpty()) {
            return "Error: Empty response from Groq";
        }

        try {
            com.google.gson.JsonObject jsonResponse =
                com.google.gson.JsonParser.parseString(response.body()).getAsJsonObject();

            return jsonResponse.getAsJsonArray("choices")
                .get(0).getAsJsonObject()
                .getAsJsonObject("message")
                .get("content").getAsString()
                .trim();

        } catch (Exception e) {
            return "Error parsing Groq response: " + e.getMessage()
                + "\nRaw: " + response.body();
        }
    }

    public static void main(String[] args) throws Exception {
        LLMClient client = new LLMClient();
        String result = client.translateToDarija("I am very happy to see you.");
        System.out.println(result);
    }
}
