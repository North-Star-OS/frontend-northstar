import { ApiError } from "@/shared/api/ApiError";

type Blocker = { message?: string; code?: string; count?: number };

function blockersText(details: unknown) {
  if (!details || typeof details !== "object" || !("blockers" in details)) return "";
  const blockers = (details as { blockers?: unknown }).blockers;
  if (!Array.isArray(blockers) || blockers.length === 0) return "";
  const summaries = blockers.map((item) => {
    const blocker = item as Blocker;
    const label = blocker.message || blocker.code || "Related records";
    return blocker.count ? `${label} (${blocker.count})` : label;
  });
  return ` ${summaries.join("; ")}.`;
}

export function getAcademicErrorMessage(error: unknown) {
  if (!(error instanceof ApiError)) return "This academic request couldn’t be completed. Try again.";
  const blockerDetails = blockersText(error.details);

  switch (error.code) {
    case "YEAR_OVERLAP":
      return "The dates overlap another academic year. Choose a different date range.";
    case "YEAR_CLOSED":
      return "This academic year is read-only. Refresh the page to load the latest status.";
    case "CLOSE_BLOCKED":
      return `This academic year can’t close until the listed work is complete.${blockerDetails}`;
    case "IN_USE":
    case "YEAR_IN_USE":
      return `This record is still in use and can’t be removed.${blockerDetails}`;
    case "USE_TEACHER_MODULE":
      return "Manage this person in the Teachers section.";
    case "TEACHER_NOT_ACTIVE":
      return "Choose an active teacher for this assignment.";
    case "TEACHER_ASSIGNED":
      return `Remove this teacher’s assignments before marking them as left.${blockerDetails}`;
    case "DEPARTMENT_HEAD":
      return `Reassign the department head before marking this teacher as left.${blockerDetails}`;
    case "DUPLICATE_CODE":
      return "That code is already in use. Choose a different code.";
    case "DUPLICATE_EMAIL":
      return "That email address already has an account.";
    case "DUPLICATE_EMPLOYEE_NO":
      return "That employee number is already in use.";
    case "CLASS_FULL":
      return "This class has no seats available. Review its capacity before trying again.";
    case "RESULT_LOCKED":
      return "This result is locked because a later enrollment exists. Withdraw that enrollment first.";
    default:
      return error.message || "This academic request couldn’t be completed. Try again.";
  }
}
