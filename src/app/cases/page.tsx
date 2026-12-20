import { createCaseListIndexRoute } from "@/components/cases/caseListRoutes";

const route = createCaseListIndexRoute("all");

export const metadata = route.metadata;

export default route.Page;
