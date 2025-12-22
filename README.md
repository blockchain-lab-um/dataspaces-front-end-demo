# Dataspace Front-end Demo

## Setup Docker

- `docker build -t dataspace-frontend-demo .`
- `docker run --env-file .env --name dataspace-frontend-demo -p 80:80 dataspace-frontend-demo`

## Setup development

- Create `.env.development` file
- `npm install`
- `npm run dev`

## Environmentals

| ENV                                                | Type      | Default value     | Required | Description                                                                                                        |
|----------------------------------------------------|-----------|-------------------|----------|--------------------------------------------------------------------------------------------------------------------|
| VITE_IS_PROVIDER                                   | `boolean` | `true`            | ⨉        | Whether connector is only consumer or provider too.                                                                |
| VITE_CONTROLPLANE_BASE_URL                         | `string`  | /                 | ✓        | Base URL of Control Plane. Without '/' at the end.                                                                 |
| VITE_CONTROLPLANE_MANAGEMENT_PATH                  | `string`  | /                 | ✓        | Path to Control Plane management API. Can start with a colon and port number. Without '/' at the end.              |
| VITE_CONTROLPLANE_CATALOG_PATH                     | `string`  | /                 | ✓        | Path to Control Plane catalog API. Can start with a colon and port number. Without '/' at the end.                 |
| VITE_CONTROLPLANE_REGISTRATION_API_PATH            | `string`  | /                 | ✓        | Path to Control Plane Registration extension API. Can start with a colon and port number. Without '/' at the end.  |
| VITE_CONTROLPLANE_API_AUTH_HEADER                  | `string`  | `x-api-key`       | ⨉        | Authentication header name for Control Plane APIs.                                                                 |
| VITE_CONTROLPLANE_API_AUTH_KEY                     | `string`  | /                 | ✓        | Authentication key for Control Plane APIs.                                                                         |
| VITE_CONTROLPLANE_MONETIZATION_MANAGEMENT_PATH     | `string`  | /                 | ✓        | Path to Control Plane monetization management API. Can start with a colon and port number. Without '/' at the end. |
| VITE_CONTROLPLANE_MONETIZATION_MANAGEMENT_AUTH_KEY | `string`  | VITE_API_AUTH_KEY | ⨉        | Authentication key for Control Plane monetization management API.                                                  |

When using ENV in Docker this is the ENV mapping: `VITE_IS_PROVIDER` -> `FRONTEND_IS_PROVIDER` (`VITE` is replaced with `FRONTEND`).

Example of Docker ENV: `FRONTEND_IS_PROVIDER=true`. There should be no `whitespaces` and no `"`.

For more information check `.env` files.
