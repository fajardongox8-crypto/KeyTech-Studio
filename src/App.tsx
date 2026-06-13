/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DashboardLayout } from "./components/layout/DashboardLayout";
import { Toaster } from "sonner";
import { SimulatorProvider } from "./context/SimulatorContext";
import { ThemeProvider } from "./context/ThemeContext";

export default function App() {
  return (
    <ThemeProvider>
      <SimulatorProvider>
        <Toaster position="bottom-right" />
        <DashboardLayout />
      </SimulatorProvider>
    </ThemeProvider>
  );
}

