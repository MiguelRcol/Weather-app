import path from "node:path";
import { fileURLToPath } from "node:url";
import CopyWebpackPlugin from "copy-webpack-plugin";
import dotenv from "dotenv";
import HtmlWebpackPlugin from "html-webpack-plugin";
import webpack from "webpack";

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default {
  entry: "./src/index.js",

  output: {
    filename: "main.[contenthash].js",
    path: path.resolve(__dirname, "dist"),
    clean: true,
  },

  module: {
    rules: [
      {
        test: /\.css$/i,
        use: ["style-loader", "css-loader"],
      },
      {
        test: /\.svg$/i,
        type: "asset/resource",
        generator: {
          filename: "assets/icons/[name].[contenthash][ext]",
        },
      },
    ],
  },

  plugins: [
    new HtmlWebpackPlugin({
      template: "./public/index.html",
      favicon: "./src/assets/icons/clear-day.svg",
    }),
    new CopyWebpackPlugin({
      patterns: [{ from: "public/icons", to: "icons" }],
    }),
    new webpack.DefinePlugin({
      "process.env.VISUAL_CROSSING_API_KEY": JSON.stringify(
        process.env.VISUAL_CROSSING_API_KEY ?? "",
      ),
    }),
  ],

  devServer: {
    open: true,
    hot: true,
  },
};
