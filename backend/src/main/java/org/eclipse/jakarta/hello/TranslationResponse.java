package org.eclipse.jakarta.hello;

public class TranslationResponse {
    private String translation;

    public TranslationResponse(String translation) {
        this.translation = translation;
    }

    public String getTranslation() { return translation; }
}
