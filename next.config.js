module.exports = {
  // Legacy codebase predates the current ESLint/Prettier ruleset; lint is
  // enforced via `npm run lint`, not as a build gate.
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    domains: ['res.cloudinary.com'],
  },
};
