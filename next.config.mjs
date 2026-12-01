/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  outputFileTracingExcludes: {
    "/*": ["./archive/**/*"],
  },
};

export default nextConfig;
