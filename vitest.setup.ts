import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";
// Unit tests inspect server modules; Next.js still enforces the real marker in builds.
vi.mock("server-only", () => ({}));
