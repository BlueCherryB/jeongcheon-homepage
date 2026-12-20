import { createCaseListPagedRoute } from "@/components/cases/caseListRoutes";

const route = createCaseListPagedRoute("advisory");

export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;

export default route.Page;
