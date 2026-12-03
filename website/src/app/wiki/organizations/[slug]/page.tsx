import { notFound } from "next/navigation";

import { CsOrganizationArticle, ExternalOrganizationArticle } from "@/components/articles/ExternalArticles";
import { OrganizationArticle } from "@/components/articles/OrganizationArticle";
import { OpenCircuitOrganizationArticle } from "@/components/articles/OpenCircuitArticles";
import { getCatalog } from "@/lib/canon/server";
import { openCircuitSplits } from "@/lib/openCircuit";

export function generateStaticParams() {
  const catalog = getCatalog();
  return [...catalog.organizations, ...catalog.openCircuit.organizations, ...(catalog.externalScene?.organizations ?? []), ...(catalog.worldState2027?.csExternalRosters.organizations ?? [])]
    .map((organization) => ({ slug: organization.slug }));
}

export default async function OrganizationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const catalog = getCatalog();
  const organization = catalog.organizations.find((entry) => entry.slug === slug);
  const reference = catalog.externalScene?.organizations.find((entry) => entry.slug === slug);
  if (!organization && reference && catalog.externalScene) {
    return <ExternalOrganizationArticle organization={reference} scene={catalog.externalScene} worldState={catalog.worldState2027} />;
  }
  const circuit = catalog.openCircuit.organizations.find((entry) => entry.slug === slug);
  if (circuit) return <OpenCircuitOrganizationArticle organization={circuit} catalog={catalog} />;
  const csOrganization = catalog.worldState2027?.csExternalRosters.organizations.find((entry) => entry.slug === slug);
  if (!organization && csOrganization && catalog.worldState2027) return <CsOrganizationArticle organization={csOrganization} worldState={catalog.worldState2027} />;
  if (!organization) notFound();
  const splits = openCircuitSplits(catalog);
  const tier3 = splits[0]?.participants.filter((team) => organization.teamIds.includes(team.id)) ?? [];
  return <OrganizationArticle organization={organization} openCircuit={{ teams: tier3, splits }}
    teams={catalog.teams.filter((team) => organization.teamIds.includes(team.id))} />;
}
