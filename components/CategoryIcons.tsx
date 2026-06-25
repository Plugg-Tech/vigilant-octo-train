import { ImageSourcePropType } from "react-native";

export interface CategoryStyle {
  image: ImageSourcePropType | null;
  bgColor: string;
}

export const CategoryStyles: Record<string, CategoryStyle> = {
  Plumbing: {
    image: require("../assets/images/categories/Plumbing.png"),
    bgColor: "#E3F2FD", // Light Blue
  },
  Electrical: {
    image: require("../assets/images/categories/Electrical.png"),
    bgColor: "#FFF3E0", // Light Orange
  },
  Cleaning: {
    image: require("../assets/images/categories/Cleaning.png"),
    bgColor: "#F3E5F5", // Light Purple
  },
  Painting: {
    image: require("../assets/images/categories/Painting.png"),
    bgColor: "#E8F5E9", // Light Green
  },
  Carpentry: {
    image: require("../assets/images/categories/Carpentry.png"),
    bgColor: "#FFEBEE", // Light Red
  },
  "AC Repair": {
    image: require("../assets/images/categories/AC Repair.png"),
    bgColor: "#E0F7FA", // Light Cyan
  },
  Mechanic: {
    image: require("../assets/images/categories/Mechanic.png"),
    bgColor: "#ECEFF1", // Light Blue Grey
  },
  Movers: {
    image: require("../assets/images/categories/Movers.png"),
    bgColor: "#FFF8E1", // Light Amber
  },
  Catering: {
    image: require("../assets/images/categories/Catering.png"),
    bgColor: "#FBE9E7", // Light Deep Orange
  },
  Photography: {
    image: require("../assets/images/categories/Photography.png"),
    bgColor: "#F3E5F5", // Light Purple
  },
  "Hair & Beauty": {
    image: require("../assets/images/categories/Hair & Beauty.png"),
    bgColor: "#FCE4EC", // Light Pink
  },
  Dispatch: {
    image: require("../assets/images/categories/Dispatch.png"),
    bgColor: "#E8EAF6", // Light Indigo
  },
  Tutoring: {
    image: require("../assets/images/categories/Tutoring.png"),
    bgColor: "#E0F2F1", // Light Teal
  },
  Fitness: {
    image: require("../assets/images/categories/Fitness.png"),
    bgColor: "#F9FBE7", // Light Lime
  },
  Gardening: {
    image: require("../assets/images/categories/Gardening.png"),
    bgColor: "#E8F5E9", // Light Green
  },
  Security: {
    image: require("../assets/images/categories/Security.png"),
    bgColor: "#ECEFF1", // Light Grey
  },
  Events: {
    image: require("../assets/images/categories/Events.png"),
    bgColor: "#FFF3E0", // Light Orange
  },
  "Tech Support": {
    image: null,
    bgColor: "#E1F5FE", // Light Light Blue
  },
};

export const getCategoryStyle = (title: string): CategoryStyle => {
  return CategoryStyles[title] || { image: null, bgColor: "#F5F5F5" };
};
