import type { ProjectItem } from "@/constants/projects";

export type ProjectSpotlightProps = {
  project: ProjectItem;
  index: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
};

export type ProjectGalleryProps = {
  projects: readonly ProjectItem[];
  activeId: string;
  onSelect: (id: string) => void;
};
