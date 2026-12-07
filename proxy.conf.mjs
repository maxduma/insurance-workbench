// Dev-server proxy: /api → json-server. API_PORT lets e2e run an isolated API instance.
export default {
  '/api': {
    target: `http://localhost:${process.env.API_PORT ?? 3001}`,
    secure: false,
  },
};
