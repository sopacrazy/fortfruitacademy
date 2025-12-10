import React from "react";
import {
  BookText,
  Users,
  FileText,
  ShoppingCart,
  DollarSign,
  Calculator,
  Laptop,
  PieChart,
  Truck,
  Package,
  Heart,
  Zap,
  Globe,
  Apple,
  Box,
  Briefcase,
  Layout,
} from "lucide-react";

export const IconMapper: React.FC<{
  name: string;
  className?: string;
  size?: number;
  style?: React.CSSProperties;
}> = ({ name, className, size = 24, style }) => {
  const props = { className, size, style };

  switch (name) {
    case "Users":
      return <Users {...props} />;
    case "FileText":
      return <FileText {...props} />;
    case "ShoppingCart":
      return <ShoppingCart {...props} />;
    case "DollarSign":
      return <DollarSign {...props} />;
    case "Calculator":
      return <Calculator {...props} />;
    case "Laptop":
      return <Laptop {...props} />;
    case "PieChart":
      return <PieChart {...props} />;
    case "Truck":
      return <Truck {...props} />;
    case "Package":
      return <Package {...props} />;
    case "Heart":
      return <Heart {...props} />;
    case "Zap":
      return <Zap {...props} />;
    case "Globe":
      return <Globe {...props} />;
    case "BookText":
      return <BookText {...props} />;
    case "Apple":
      return <Apple {...props} />;
    case "Box":
      return <Box {...props} />;
    case "Briefcase":
      return <Briefcase {...props} />;
    case "Layout":
      return <Layout {...props} />;
    default:
      return <BookText {...props} />;
  }
};
