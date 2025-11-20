
import { EvaluationMethod } from "@/types/supplier";

export const mapMethodToDatabaseMethod = (method: EvaluationMethod): "Test" | "Practical" | "Indicator" => {
  switch (method) {
    case "Documentary": return "Test";
    case "SiteVisit": return "Practical";
    case "SampleTest": return "Indicator";
    default:
      return "Test";
  }
};

export const mapDatabaseMethodToMethod = (dbMethod: "Test" | "Practical" | "Indicator"): EvaluationMethod => {
  switch (dbMethod) {
    case "Test": return "Documentary";
    case "Practical": return "SiteVisit";
    case "Indicator": return "SampleTest";
    default:
      return "Documentary";
  }
};
