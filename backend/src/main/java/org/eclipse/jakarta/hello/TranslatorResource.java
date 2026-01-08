package org.eclipse.jakarta.hello;

import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.json.Json;
import jakarta.json.JsonObject;

@Path("/translator")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class TranslatorResource {

    private final LLMClient client = new LLMClient();

    @POST
    @Path("/translate")
    public Response translate(JsonObject input) {

        String englishText = input.getString("text", "");

        if (englishText.isBlank()) {
            JsonObject error = Json.createObjectBuilder()
                    .add("error", "text field is required")
                    .build();
            return addCors(Response.status(Response.Status.BAD_REQUEST).entity(error));
        }

        try {
            String translated = client.translateToDarija(englishText);

            JsonObject json = Json.createObjectBuilder()
                    .add("translation", translated)
                    .build();

            return addCors(Response.ok(json));

        } catch (Exception e) {
            JsonObject json = Json.createObjectBuilder()
                    .add("error", e.getMessage())
                    .build();

            return addCors(Response.status(500).entity(json));
        }
    }

    /**
     * Adds necessary CORS headers for Chrome Extensions
     */
    private Response addCors(Response.ResponseBuilder rb) {
        return rb
            .header("Access-Control-Allow-Origin", "*")
            .header("Access-Control-Allow-Headers", "origin, content-type, accept, authorization")
            .header("Access-Control-Allow-Credentials", "true")
            .header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS, HEAD")
            .build();
    }

    /**
     * Handle CORS preflight (OPTIONS request)
     */
    @OPTIONS
    @Path("/translate")
    public Response options() {
        return addCors(Response.ok());
    }
}
