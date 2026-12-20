import { createCaseListIndexRoute } from "@/components/cases/caseListRoutes";

const route = createCaseListIndexRoute("advisory");

export const metadata = route.metadata;

export default route.Page;
