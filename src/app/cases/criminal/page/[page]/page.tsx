import { createCaseListPagedRoute } from "@/components/cases/caseListRoutes";

const route = createCaseListPagedRoute("criminal");

export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;

export default route.Page;
