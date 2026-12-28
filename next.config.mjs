/** @type {import('next').NextConfig} */
const nextConfig = {
  // MIIT is no longer on the site. Old links go to the project list.
  redirects: async () => [{ source: "/work/miit", destination: "/#projects", permanent: true }],
};

export default nextConfig;
