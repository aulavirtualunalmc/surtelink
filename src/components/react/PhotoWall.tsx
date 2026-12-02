import { useEffect, useState } from "react";
import DriftWall from "../vendor/react-bits/DriftWall";

const names = [
  "dress", "burger", "haircut", "camera", "bag", "pizza", "barbershop", "headphones", "sneaker", "coffee",
  "cosmetics", "plant", "jacket", "cupcake", "clippers", "laptop", "watch", "salad", "beard", "book",
];
const items = names.map((name) => ({ image: `/photos/${name}.jpg` }));

export default function PhotoWall() {
  const [narrow, setNarrow] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 700px)");
    const update = () => setNarrow(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return (
    <DriftWall
      items={items}
      columns={narrow ? 4 : 9}
      tileWidth={narrow ? 130 : 190}
      tileHeight={narrow ? 130 : 190}
      gap={14}
      radius={22}
      tilt={14}
      turn={-8}
      depth={60}
      speed={24}
      parallax={0.4}
      dim={0.38}
      fade={0.55}
      lift={0}
      overlayColor="#0c0f16"
    />
  );
}
