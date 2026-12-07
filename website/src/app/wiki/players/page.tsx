import Image from "next/image";
import Link from "next/link";

import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CsRoleIcons } from "@/components/CsRoleIcons";
import { NationalityFlags } from "@/components/NationalityFlags";
import { PageHeader } from "@/components/PageHeader";
import { RoleIcon } from "@/components/RoleIcon";
import { BrandLogo } from "@/components/UniformPanel";
import { orgEmblem } from "@/components/OrgLogo";
import { hasPortrait } from "@/components/PlayerPortrait";
import { getCatalog } from "@/lib/canon/server";
import styles from "./players.module.css";

export const metadata = { title: "Players" };

const leagueRoles = ["Top", "Jungle", "Mid", "ADC", "Support"];
const csRoles = ["IGL", "AWPer", "Rifler"];

function directoryRole(role: string, isCs: boolean) {
  if (isCs) {
    if (/igl/i.test(role)) return "IGL";
    if (/awper/i.test(role)) return "AWPer";
    return "Rifler";
  }
  return /^bot/i.test(role) ? "ADC" : role;
}

export default function PlayersPage() {
  const catalog = getCatalog();
  const allPlayers = catalog.players;
  const teams = catalog.teams
    .map((team) => ({ team, players: allPlayers.filter((player) => player.currentTeamId === team.id) }))
    .filter((entry) => entry.players.length > 0);
  const total = allPlayers.length;

  return (
    <>
      <Breadcrumbs items={[{ label: "Kairospedia", href: "/wiki" }, { label: "Players" }]} />
      <PageHeader
        eyebrow={`${total} players`}
        title="Players"
        description="Kairos players, grouped by the roster they play on."
        compact
      />
      {teams.map(({ team, players }) => {
        const isCs = team.gameName.toLowerCase().includes("counter");
        const roles = isCs ? csRoles : leagueRoles;
        const sorted = players.map(player => ({ ...player, role: directoryRole(player.role, isCs) }))
          .sort((a, b) => roles.indexOf(a.role) - roles.indexOf(b.role) || a.nickname.localeCompare(b.nickname));
        const onBench = (playerId: string) => team.roster.some((entry) => entry.playerId === playerId && entry.isStarter === false && !entry.leftDate);
        const active = sorted.filter((player) => !onBench(player.id));
        const inactive = sorted.filter((player) => onBench(player.id));
        const card = (player: typeof sorted[number]) => (
                <Link className={styles.player} href={`/wiki/players/${player.slug}`} key={player.id}>
            <span className={styles.photo}>
              {hasPortrait(player.id)
                ? <Image src={`/portraits/${player.id}.png`} alt="" fill sizes="(max-width: 640px) 45vw, (max-width: 1100px) 30vw, 230px" />
                : <span className={styles.monogram} aria-hidden="true">{player.nickname.slice(0, 2)}</span>}
              {player.isCaptain && <span className={styles.captain}>Captain</span>}
            </span>
            <span className={styles.info}>
              <span className={styles.nick}>{player.nickname}<NationalityFlags nationality={player.nationality} nationalities={player.nationalities} compact /></span>
              <span className={styles.real}>{player.realName}</span>
              <span className={styles.role}>{isCs ? <CsRoleIcons role={player.role} size={18} /> : <RoleIcon role={player.role} />}{player.role}</span>
            </span>
          </Link>
        );
        return (
          <section className={styles.team} key={team.id} aria-labelledby={`team-${team.id}`}>
            <div className={styles.teamHead}>
              <span className={styles.teamLogo}>{team.organizationId === "kairos-esports" ? <BrandLogo organizationId={team.organizationId} teamId={team.id} width={40} /> : orgEmblem(team.organizationId, team.name, 40) ?? <strong>{team.shortName.slice(0, 2)}</strong>}</span>
              <div className={styles.teamTitle}>
                <h2 id={`team-${team.id}`}>{team.name}</h2>
                <p className={styles.teamMeta}>{team.gameName}{team.headCoachName ? ` \u00B7 Coach ${team.headCoachName}` : ""} &middot; {players.length} players</p>
              </div>
              <Link className={styles.teamLink} href={`/wiki/teams/${team.slug}`}>Team page <span aria-hidden="true">&rarr;</span></Link>
            </div>
            <div className={styles.roster}>
              {active.map(card)}
            </div>
            {inactive.length > 0 && <>
              <h3 className={styles.benchHead}>Inactive</h3>
              <div className={`${styles.roster} ${styles.bench}`}>
                {inactive.map(card)}
              </div>
            </>}
          </section>
        );
      })}
    </>
  );
}
