export type CreatedSighting = {
  id: string;
  species: string;
  description: string | null;
  location: {
    latitude: number;
    longitude: number;
  };
  locationSource: "gps" | "manual";
  animalCondition: "apparently_healthy" | "injured" | "unknown" | "dead";
  sightingDate: string;
  createdBy: string;
  createdAt: string;
};
