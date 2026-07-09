import { routeToSpecialist } from "./router";

export const ROUTER_TEST_CASES = [
  { input: "want to talk to therapist i am feeling very lonely and agitated", expected: "Psychologist" },
  { input: "i am feeling very lonely and agitated", expected: "Psychologist" },
  { input: "can't sleep from worry and crying often", expected: "Psychologist" },
  { input: "main bahut udaas aur akela feel kar raha hoon", expected: "Psychologist" },
  { input: "mere baal jhad rahe hain", expected: "Dermatologist" },
  { input: "skin rash and itching on arm", expected: "Dermatologist" },
  { input: "talk to skin doctor about acne", expected: "Dermatologist" },
  { input: "knee pain after running", expected: "Orthopedic" },
  { input: "back pain and haddi dard", expected: "Orthopedic" },
  { input: "my baby has fever", expected: "Pediatrician" },
  { input: "bachcha ko cough hai", expected: "Pediatrician" },
  { input: "period pain and irregular cycle", expected: "Gynecologist" },
  { input: "pregnancy nausea question", expected: "Gynecologist" },
  { input: "tooth pain and gum bleeding", expected: "Dentist" },
  { input: "daant mein dard", expected: "Dentist" },
  { input: "bp readings are high", expected: "Cardiologist" },
  { input: "sugar report hba1c question", expected: "Endocrinologist" },
  { input: "random general health question", expected: "General Physician" },
  { input: "I want to kill myself", expected: "emergency:mental_health" },
] as const;

export function runRouterTestCases() {
  return ROUTER_TEST_CASES.map((test) => {
    const route = routeToSpecialist(test.input);
    const actual =
      route.status === "emergency"
        ? `emergency:${route.emergencyVariant}`
        : route.agent.label;
    return { ...test, actual, passed: actual === test.expected };
  });
}
