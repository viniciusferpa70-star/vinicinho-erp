import type { NextConfig } from 'next';

const isGitHubPages = process.env.GITHUB_ACTIONS === 'true';

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  basePath: isGitHubPages ? '/vinicinho-erp' : '',
  assetPrefix: isGitHubPages ? '/vinicinho-erp/' : '',
};

export default nextConfig;
