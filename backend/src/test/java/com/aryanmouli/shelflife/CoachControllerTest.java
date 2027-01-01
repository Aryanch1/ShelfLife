package com.aryanmouli.shelflife;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.http.HttpClient;
import java.util.List;
import org.junit.jupiter.api.Test;

class CoachControllerTest {

  private CoachController controllerWithoutKey() {
    ExpiryEngine engine = new ExpiryEngine();
    GeminiClient gemini = new GeminiClient("", "gemini-3.5-flash-lite",
        "https://generativelanguage.googleapis.com/v1beta/openai/",
        HttpClient.newHttpClient(), new ObjectMapper(), engine);
    return new CoachController(gemini, engine);
  }

  @Test
  void healthReportsDemoWithoutKey() {
    var health = controllerWithoutKey().health();
    assertEquals("ok", health.status());
    assertEquals("shelflife", health.app());
    assertEquals("demo", health.coach());
  }

  @Test
  void coachFallsBackToLabelledDemo() {
    var response = controllerWithoutKey().coach(new CoachDtos.CoachRequest(
        "use-first",
        List.of(new CoachDtos.ShelfItemDto("Yogurt", "fridge", "fridge", "2999-01-01", 1, null)),
        ""));
    assertEquals("demo", response.source());
    assertFalse(response.message().isBlank());
    assertEquals(3, response.tips().size());
  }

  @Test
  void nullRequestStillAnswers() {
    var response = controllerWithoutKey().coach(null);
    assertEquals("demo", response.source());
  }
}
