import { GetServerSideProps } from "next";
import Head from "next/head";
import { NextSeo } from "next-seo";
import { getDataset } from "@/lib/queries/dataset";
import { getTypeBadgeClass, getFormatBadge, formatDate } from "@/lib/uiUtils";
import type React from "react";
import { Clock, Download, DownloadIcon, ExternalLinkIcon } from "lucide-react";
import { ArrowPathIcon, HashtagIcon } from "@heroicons/react/24/outline";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import NavBar from "@/components/_shared/NavBar";
import { Footer } from "@/components/_shared/Footer";
import { Fragment } from "react";
import Link from "next/link";
import { Dataset } from "@/types/ckan";
import Image from "next/image";
import Markdown from "react-markdown";

interface DatasetPageProps {
  dataset: Dataset;
}

export const getServerSideProps: GetServerSideProps<DatasetPageProps> = async (
  context
) => {
  try {
    const datasetName = context.params?.dataset as string;
    let dataset = await getDataset({ name: datasetName as string });
    if (!dataset) {
      return {
        notFound: true,
      };
    }
    return {
      props: {
        dataset,
      },
    };
  } catch (e) {
    console.error(e);
    return {
      notFound: true,
    };
  }
};

export default function DatasetPage({ dataset }: DatasetPageProps) {
  const openGraphImages = [];

  if (dataset.image_url) {
    openGraphImages.push({
      url: dataset.image_url,
      width: 1200,
      height: 630,
      alt: dataset.title || "Dataset preview",
      type: "image/jpeg",
    });
  }

  // Fallback to default logo if no image_url
  if (openGraphImages.length === 0) {
    openGraphImages.push({
      url: "https://data.a2gov.org/images/screenshot-homepage.png",
      alt: "City of Ann Arbor Open Data Portal",
      width: 1200,
      height: 627,
      type: "image/png",
    });
  }

  return (
    <div className="">
      <NextSeo
        title={`${dataset.title} - City of Ann Arbor Open Data Portal`}
        description={
          dataset.notes ||
          `${dataset.ann_arbor_dataset_type} from City of Ann Arbor Open Data Portal`
        }
        openGraph={{
          title: dataset.title,
          description:
            dataset.notes ||
            `${dataset.ann_arbor_dataset_type} from City of Ann Arbor Open Data Portal`,
          url: `https://data.a2gov.org/${dataset.organization?.name}/${dataset.name}`,
          type: "website",
          images: openGraphImages,
        }}
        twitter={{
          cardType: "summary_large_image",
        }}
      />
      <Head>
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <div className="lg:min-h-[1250px] bg-gradient-to-t from-[#E2F1E4] to-[#FFFFFF] to-65% pb-28">
        <NavBar />
        <div className="h-[156px] bg-gradient-to-b from-[#E2F1E4] to-[#FFFFFF] to-65%"></div>
        <div className="hidden lg:block lg:absolute lg:top-28 lg:left-0 w-full h-[236px] lg:bg-[url('/images/bg-image.png')] bg-contain"></div>
        <div className="lg:pt-3 relative z-10">
          <MainContent dataset={dataset} />
          <Image
            src="/images/leaf.svg"
            alt="leaf"
            width={350}
            height={443}
            className="hidden md:block absolute right-0 top-[420px] -z-10"
          />
        </div>
      </div>
      <div>
        <Footer />
      </div>
    </div>
  );
}

function MainContent({ dataset }: { dataset: Dataset }) {
  return (
    <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-0 z-20">
      <div className="flex flex-col gap-y-5 w-full">
        <div className="w-full bg-white p-6 sm:p-8 lg:px-12 rounded-lg shadow-lg">
          <Breadcrumbs dataset={dataset} />
          <TitleSection dataset={dataset} />
        </div>
        <div className="">
          <TabsSection dataset={dataset} />
        </div>
      </div>
    </main>
  );
}

function Breadcrumbs({ dataset }: { dataset: Dataset }) {
  return (
    <Breadcrumb className="mb-4">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink
            href="/"
            className="text-ann-arbor-primary-blue hover:underline"
          >
            Home
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink
            href="/search"
            className="text-ann-arbor-primary-blue hover:underline"
          >
            Data
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage className="text-ann-arbor-primary-blue">
            {dataset.title || dataset.name}
          </BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

function TitleSection({ dataset }: { dataset: Dataset }) {
  return (
    <div className="mb-6">
      <div className="flex flex-col sm:flex-row items-start gap-4">
        <div className="flex-1">
          <div className="flex flex-col md:flex-row sm:items-start gap-x-2 mb-1">
            <h1 className="leading-tight text-black text-3xl font-bold">
              {dataset.title || dataset.name}
            </h1>
            <Badge
              variant="outline"
              className={`w-fit text-gray-800 mt-1 text-sm font-normal border-0 ${getTypeBadgeClass(
                dataset.ann_arbor_dataset_type || "dataset"
              )}`}
            >
              {dataset.ann_arbor_dataset_type || "dataset"}
            </Badge>
          </div>
          <p className="text-sm font-normal text-black mb-3 mt-2 prose max-w-none">
            <Markdown
              components={{
                a: ({ node, ...props }) => (
                  <a {...props} target="_blank" rel="noopener noreferrer" />
                ),
              }}
            >
              {dataset.notes}
            </Markdown>
          </p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-normal text-black mb-3">
            {dataset.metadata_created && (
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 mb-0.5" />
                Created {formatDate(dataset.metadata_created)}
              </div>
            )}
            {dataset.metadata_modified && (
              <div className="flex items-center gap-1">
                <ArrowPathIcon className="w-4 h-4 mb-0.5" />
                Updated {formatDate(dataset.metadata_modified)}
              </div>
            )}
            {dataset.tags && dataset.tags.length > 0 && (
              <div className="flex items-center gap-1">
                <HashtagIcon className="w-4 h-4 mb-0.5" />
                {dataset.tags.map((tag, i) => (
                  <Link href={`/search?tags=${tag.name}`}>
                    {tag.display_name}
                    {i < dataset.tags.length - 1 ? "," : ""}
                  </Link>
                ))}
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {[...new Set(dataset.resources.map((r) => r.format) ?? [])].map(
              (format) => (
                <Fragment key={`format-${format}`}>
                  {getFormatBadge(format)}
                </Fragment>
              )
            )}
          </div>
          {dataset.ann_arbor_dataset_type != "dataset" && (
            <Link
              href={dataset.visualization_url ?? ""}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button className="text-base font-bold text-white bg-ann-arbor-accent-green hover:bg-opacity-90 mt-7 py-2 px-4">
                Visit {dataset.ann_arbor_dataset_type}{" "}
                <ExternalLinkIcon
                  width={18}
                  height={18}
                  className={"text-white"}
                />
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

function TabsSection({ dataset }: { dataset: Dataset }) {
  const hideResources =
    dataset.ann_arbor_dataset_type != "dataset" && !dataset.resources?.length;
  return (
    <Tabs
      defaultValue={!hideResources ? "resources" : "overview"}
      className="bg-transparent drop-shadow-xl"
    >
      <TabsList className="flex justify-start bg-transparent rounded-none mb-0 p-0 border-b-0 h-auto overflow-x-scroll md:overflow-x-visible">
        {!hideResources && (
          <TabsTrigger
            value="resources"
            className="min-h-[60px] font-normal text-base block py-4 px-12 data-[state=active]:border-b-0 data-[state=active]:font-bold data-[state=active]:bg-white data-[state=active]:text-ann-arbor-gray-600 data-[state=active]:shadow-none data-[state=active]:border-t-[3px] data-[state=active]:border-t-ann-arbor-accent-green rounded-none rounded-t-[10px]"
          >
            Resources
          </TabsTrigger>
        )}
        <TabsTrigger
          value="overview"
          className="min-h-[60px] font-normal text-base block py-4 px-12 data-[state=active]:border-b-0 data-[state=active]:font-bold data-[state=active]:bg-white data-[state=active]:text-ann-arbor-gray-600 data-[state=active]:shadow-none data-[state=active]:border-t-[3px] data-[state=active]:border-t-ann-arbor-accent-green rounded-none rounded-t-[10px]"
        >
          Overview
        </TabsTrigger>
        {dataset.ann_arbor_dataset_type === "dataset" && (
          <TabsTrigger
            value="api"
            className="min-h-[60px] font-normal text-base block py-4 px-12 data-[state=active]:border-b-0 data-[state=active]:font-bold data-[state=active]:bg-white data-[state=active]:text-ann-arbor-gray-600 data-[state=active]:shadow-none data-[state=active]:border-t-[3px] data-[state=active]:border-t-ann-arbor-accent-green rounded-none rounded-t-[10px]"
          >
            API Documentation
          </TabsTrigger>
        )}
      </TabsList>
      <TabsContent
        value="resources"
        className="bg-white p-12 border-none rounded-b-[10px] mt-0"
      >
        <ResourcesContent dataset={dataset} />
      </TabsContent>
      <TabsContent
        value="overview"
        className="bg-white p-12 border-none rounded-b-[10px] mt-0"
      >
        <OverviewContent dataset={dataset} />
      </TabsContent>
      {dataset.ann_arbor_dataset_type === "dataset" && (
        <TabsContent
          value="api"
          className="bg-white p-12 border-none rounded-b-[10px] mt-0"
        >
          <ApiCodeTabs
            url={process.env.NEXT_PUBLIC_CKAN_URL}
            packageId={dataset.id}
          />
        </TabsContent>
      )}
    </Tabs>
  );
}

function OverviewContent({ dataset }: { dataset: Dataset }) {
  const detailItem = (label: string, value: string | React.ReactNode) => (
    <div className="mb-4">
      <h3 className="text-base font-medium mb-1">{label}</h3>
      {typeof value === "string" ? (
        <p className="text-gray-500 text-sm">{value}</p>
      ) : (
        value
      )}
    </div>
  );

  const extras = dataset.extras;
  const ckanUrl = process.env.NEXT_PUBLIC_CKAN_URL;

  return (
    <div>
      <div className="mb-6 flex gap-x-2 items-center">
        <h2 className="text-base font-normal text-ann-arbor-primary-blue mb-2">
          Export metadata in
        </h2>
        <div className="flex space-x-4 mb-2 text-base font-normal">
          <Link
            href={`${ckanUrl}/dataset/${dataset.name}.xml`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button
              variant="link"
              className="p-0 h-auto hover:underline font-normal"
            >
              <Download size={16} className="text-ann-arbor-primary-blue" /> RDF
            </Button>
          </Link>
          <Link
            href={`${ckanUrl}/dataset/${dataset.name}.ttl`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button
              variant="link"
              className="p-0 h-auto hover:underline font-normal"
            >
              <Download size={16} className="text-ann-arbor-primary-blue" /> TTL
            </Button>
          </Link>
          <Link
            href={`${ckanUrl}/dataset/${dataset.name}.jsonld`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button
              variant="link"
              className="p-0 h-auto hover:underline font-normal"
            >
              <Download size={16} className="text-ann-arbor-primary-blue" />
              JSON-LD
            </Button>
          </Link>
        </div>
      </div>

      {dataset.url && (
        <div className="mb-4">
          <h3 className="text-base font-medium mb-1">Source</h3>
          <a
            href={dataset.url}
            className="text-sm text-ann-arbor-primary-blue hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            {dataset.url}
          </a>
        </div>
      )}
      {dataset.version && detailItem("Version", dataset.version)}
      {dataset.author && detailItem("Technical Support", dataset.author)}
      {dataset.author_email &&
        detailItem(
          "Technical Support Email",
          <Link
            href={`mailto:${dataset.author_email}`}
            className="text-sm text-ann-arbor-primary-blue"
          >
            {dataset.author_email}
          </Link>
        )}
      {dataset.maintainer &&
        detailItem("Subject Matter Expert", dataset.maintainer)}
      {dataset.maintainer_email &&
        detailItem(
          "Subject Matter Expert Email",
          <Link
            href={`mailto:${dataset.maintainer_email}`}
            className="text-sm text-ann-arbor-primary-blue"
          >
            {dataset.maintainer_email}
          </Link>
        )}

      {detailItem("Created date", formatDate(dataset.metadata_created))}
      {detailItem("Last updated date", formatDate(dataset.metadata_modified))}
      {extras?.map((e) => (
        <div key={`extra-${e.key}`}>{detailItem(e.key, e.value)}</div>
      ))}
      {dataset.license_url &&
        detailItem(
          "License",
          <Link
            className="no-underline text-sm text-ann-arbor-primary-blue hover:underline"
            href={dataset.license_url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {dataset.license_title}
          </Link>
        )}
    </div>
  );
}

function ResourcesContent({ dataset }: { dataset: Dataset }) {
  const getFileIcon = (format: string) => {
    const formatLower = format?.toLowerCase() || "";
    const iconClass = "w-8 h-10 relative overflow-hidden";

    switch (formatLower) {
      case "xls":
      case "xlsx":
        return (
          <div data-file-type="XLS" className={iconClass}>
            <img src="/icons/xls.svg" alt="xls" />
          </div>
        );
      case "csv":
        return (
          <div data-file-type="CSV" className={iconClass}>
            <img src="/icons/csv.svg" alt="csv" />
          </div>
        );
      case "xml":
        return (
          <div data-file-type="XML" className={iconClass}>
            <img src="/icons/xml.svg" alt="xml" />
          </div>
        );
      case "json":
        return (
          <div data-file-type="JSON" className={iconClass}>
            <img src="/icons/json.svg" alt="json" />
          </div>
        );
      default:
        return <></>;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (!bytes) return "";
    const kb = bytes / 1024;
    return `${Math.round(kb)} KB`;
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  if (!dataset.resources || dataset.resources.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">
          No resources available for this dataset.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="mb-4">
        <h3 className="text-gray-800 text-base font-semibold leading-tight">
          {dataset.resources.length} resource
          {dataset.resources.length !== 1 ? "s" : ""}
        </h3>
      </div>
      <div className="flex flex-col gap-2">
        {dataset.resources.map((resource, index) => (
          <div
            key={resource.id}
            className={`group pl-4 pr-6 py-4 rounded-[20px] hover:bg-ann-arbor-groups-5/20 outline outline-1 outline-offset-[-1px] outline-gray-200 inline-flex justify-start items-center gap-4 
            `}
          >
            {getFileIcon(resource.format)}
            <div className="flex-1 inline-flex flex-col justify-start items-start">
              <div className="self-stretch justify-center text-gray-800 text-base font-medium leading-normal">
                {resource.name || `Resource ${index + 1}`}
              </div>
              <div className="self-stretch justify-center text-gray-500 text-xs font-normal leading-tight">
                {resource.last_modified &&
                  `Updated ${formatDate(resource.last_modified)}`}
                {resource.last_modified && resource.size && " | "}
                {resource.size && formatFileSize(resource.size)}
              </div>
              <div className="self-stretch justify-center text-gray-600 text-md font-normal leading-tight">
                {resource.description}
              </div>
            </div>
            <div className="flex items-center gap-x-4">
              {resource.datastore_active && (
                <Button
                  asChild
                  className="bg-ann-arbor-accent-green text-white hover:bg-ann-arbor-accent-green/80"
                >
                  <Link
                    href={`/@${dataset.organization.name}/${dataset.name}/r/${resource.id}`}
                  >
                    Preview
                  </Link>
                </Button>
              )}
              <Link href={`${resource.url}`}>
                <DownloadIcon className="text-gray-700 w-5 h-5" />
                <span className="ml-2 sr-only">Download resource</span>
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface ApiCodeTabsProps {
  url: string;
  packageId: string;
}

export function ApiCodeTabs({ url, packageId }: ApiCodeTabsProps) {
  const pythonCode = `
import requests

api_url = '${url}/api/3/action/package_show'
dataset_id = '${packageId}'

params = {
    'id': dataset_id
}

response = requests.get(api_url, params=params)

if response.status_code == 200:
    data = response.json()
    if data.get('success'):
        dataset = data['result']
        print(dataset)
    else:
        print("API responded with success=False")
else:
    print(f"Request failed with status code {response.status_code}")
  `;

  const javascriptCode = `
const apiUrl = '${url}/api/3/action/package_show';
const datasetId = '${packageId}';

async function fetchDataset() {
  try {
    const response = await fetch(\`\${apiUrl}?id=\${datasetId}\`);
    if (!response.ok) {
      throw new Error(\`HTTP error! status: \${response.status}\`);
    }
    const data = await response.json();
    console.log(data.result);
  } catch (error) {
    console.error('Failed to fetch dataset:', error);
  }
}

fetchDataset();
`;

  const curlCode = `
  curl -X GET "${url}/api/3/action/package_show?id=${packageId}"
  `;

  return (
    <div className="w-full">
      <div className="max-w-[680px] pb-4">
        <span className="text-gray-800 text-base font-normal leading-relaxed">
          Access package data via a web API with powerful query support. Further
          information in the main{" "}
        </span>
        <a
          href="https://docs.ckan.org/en/2.11/"
          className="text-[#00565b] text-base font-medium underline leading-relaxed"
        >
          CKAN API guide.
        </a>
      </div>
      <Tabs defaultValue="python" className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-gray-100 p-1 rounded-t-lg max-w-[433px]">
          <TabsTrigger
            value="python"
            className="data-[state=active]:bg-ann-arbor-accent-green data-[state=active]:text-white data-[state=inactive]:bg-gray-100 dark:data-[state=inactive]:bg-gray-800 rounded-md py-2 text-sm font-medium"
          >
            Python
          </TabsTrigger>
          <TabsTrigger
            value="javascript"
            className="data-[state=active]:bg-ann-arbor-accent-green data-[state=active]:text-white data-[state=inactive]:bg-gray-100 dark:data-[state=inactive]:bg-gray-800 rounded-md py-2 text-sm font-medium"
          >
            JavaScript
          </TabsTrigger>
          <TabsTrigger
            value="curl"
            className="data-[state=active]:bg-ann-arbor-accent-green data-[state=active]:text-white data-[state=inactive]:bg-gray-100 dark:data-[state=inactive]:bg-gray-800 rounded-md py-2 text-sm font-medium"
          >
            curl
          </TabsTrigger>
        </TabsList>
        <div className="bg-[#f7fbfe] p-4 rounded-b-lg mt-5 max-w-[1000px]">
          <TabsContent value="python" className="mt-0">
            <pre className="text-sm overflow-x-auto p-4 text-gray-800 rounded-md">
              <code>{pythonCode.trim()}</code>
            </pre>
          </TabsContent>
          <TabsContent value="javascript" className="mt-0">
            <pre className="text-sm overflow-x-auto p-4 text-gray-800 rounded-md">
              <code>{javascriptCode.trim()}</code>
            </pre>
          </TabsContent>
          <TabsContent value="curl" className="mt-0">
            <pre className="text-sm overflow-x-auto p-4 text-gray-800 rounded-md">
              <code>{curlCode.trim()}</code>
            </pre>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
