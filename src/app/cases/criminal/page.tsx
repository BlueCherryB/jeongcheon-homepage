import { createCaseListIndexRoute } from "@/components/cases/caseListRoutes";

const route = createCaseListIndexRoute("criminal");

export const metadata = route.metadata;

export default route.Page;
