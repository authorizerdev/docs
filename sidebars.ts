import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  docsSidebar: [
    'introduction',
    {
      type: 'category',
      label: 'Getting Started',
      collapsed: false,
      items: [
        'getting-started/index',
        'getting-started/react',
        'getting-started/nextjs',
        'getting-started/nodejs',
        'getting-started/go',
        'getting-started/python',
      ],
    },
    {
      type: 'category',
      label: 'Core',
      items: [
        'core/index',
        'core/server-config',
        'core/security',
        'core/authorization',
        'core/fga-guide',
        'core/databases',
        'core/endpoints',
        'core/graphql-api',
        'core/rest-api',
        'core/grpc',
        'core/mcp',
        'core/oauth2-oidc',
        'core/client-registry',
        'core/sso-guide',
        'core/email',
        'core/email-verification-contract',
        'core/rate-limiting',
        'core/metrics-monitoring',
      ],
    },
    {
      type: 'category',
      label: 'Enterprise',
      items: [
        'enterprise/organizations',
        'enterprise/org-domains',
        'enterprise/org-sso-oidc',
        'enterprise/org-saml',
        'enterprise/saml-idp',
        'enterprise/scim',
        'enterprise/token-exchange',
        'enterprise/ciba',
        'enterprise/agent-identity',
        'enterprise/workload-identity',
      ],
    },
    {
      type: 'category',
      label: 'Deployment',
      items: [
        'deployment/index',
        'deployment/docker',
        'deployment/binary',
        'deployment/kubernetes',
        'deployment/helm-chart',
        'deployment/heroku',
        'deployment/railway',
        'deployment/render',
        'deployment/fly-io',
        'deployment/koyeb',
        'deployment/easypanel',
        'deployment/alibaba-cloud',
      ],
    },
    {
      type: 'category',
      label: 'Integrations',
      items: [
        'integrations/hasura',
        'integrations/react-native',
        'integrations/gatsbyjs',
        'integrations/surrealdb',
      ],
    },
    {
      type: 'category',
      label: 'Migration',
      items: [
        'migration/v1-to-v2',
        'migration/v2.5.2-to-v2.5.3',
        'migration/v2.5.3-to-v2.5.4',
      ],
    },
    'faq',
    'contributing',
  ],
  sdksSidebar: [
    {
      type: 'category',
      label: 'authorizer-js',
      collapsed: false,
      items: [
        'sdks/authorizer-js/index',
        'sdks/authorizer-js/functions',
        'sdks/authorizer-js/admin',
      ],
    },
    {
      type: 'category',
      label: 'authorizer-react',
      items: [
        'sdks/authorizer-react/index',
        'sdks/authorizer-react/components',
        'sdks/authorizer-react/hooks',
        'sdks/authorizer-react/integration',
      ],
    },
    {
      type: 'category',
      label: 'authorizer-go',
      items: [
        'sdks/authorizer-go/index',
        'sdks/authorizer-go/functions',
        'sdks/authorizer-go/example',
        'sdks/authorizer-go/admin',
      ],
    },
    {
      type: 'category',
      label: 'authorizer-python',
      items: [
        'sdks/authorizer-python/index',
        'sdks/authorizer-python/functions',
        'sdks/authorizer-python/fga',
        'sdks/authorizer-python/admin',
      ],
    },
    {
      type: 'category',
      label: 'authorizer-svelte',
      items: [
        'sdks/authorizer-svelte/index',
        'sdks/authorizer-svelte/components',
      ],
    },
    {
      type: 'category',
      label: 'authorizer-flutter',
      items: [
        'sdks/authorizer-flutter/index',
      ],
    },
    {
      type: 'category',
      label: 'authorizer-vue',
      items: [
        'sdks/authorizer-vue/index',
      ],
    },
  ],
};

export default sidebars;
