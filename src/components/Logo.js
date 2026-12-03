import React from "react";
import { Image } from "react-native";

export default function Logo({ size = 100 }) {
  return (
    <Image
      source={require("../../assets/logo.png")}
      style={{ width: size, height: size, borderRadius: size / 2, overflow: "hidden" }}
      resizeMode="cover"
    />
  );
}
