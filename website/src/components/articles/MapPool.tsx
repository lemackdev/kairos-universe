import styles from "./MapPool.module.css";

// Strip image (cropped in-game screenshot in public/maps) and band colour of each canon map.
const mapArt: Record<string, { image: string; color: string }> = {
  Cache: { image: "/maps/cache.jpg", color: "#1b8fc4" },
  Cobblestone: { image: "/maps/cobblestone.jpg", color: "#2e8b57" },
  "Dust II": { image: "/maps/dust-ii.jpg", color: "#c9a21c" },
  Inferno: { image: "/maps/inferno.jpg", color: "#2a5c96" },
  Nuke: { image: "/maps/nuke.jpg", color: "#a8323c" },
  Overpass: { image: "/maps/overpass.jpg", color: "#7a43b6" },
  Train: { image: "/maps/train.jpg", color: "#bf2f6e" },
};

export function MapPool({ maps }: { maps: string[] }) {
  return <div className={styles.pool}>
    <ul aria-label="Map pool">
      {maps.map((map) => {
        const art = mapArt[map];
        return <li key={map} style={{ "--band": art?.color ?? "#4a545c" } as React.CSSProperties}>
          {art && <img src={art.image} alt="" width={800} height={110} loading="lazy" />}
          <span>{map}</span>
        </li>;
      })}
    </ul>
  </div>;
}
