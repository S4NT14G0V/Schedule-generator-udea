import { useLayoutEffect } from "react";
import "../src/design/design.css";

/**
 * Decorador global: aplica el tema (claro/oscuro) del toolbar sobre <html>,
 * igual que lo hace la app con la clase `dark`.
 */
function ThemeDecorator(Story, context) {
  const isDark = context.globals.theme === "dark";
  useLayoutEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);
  return <Story />;
}

/** @type { import('@storybook/react-vite').Preview } */
const preview = {
  decorators: [ThemeDecorator],
  globalTypes: {
    theme: {
      description: "Tema de la interfaz",
      toolbar: {
        title: "Tema",
        icon: "mirror",
        items: [
          { value: "light", title: "Claro", icon: "sun" },
          { value: "dark", title: "Oscuro", icon: "moon" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: "light" },
  parameters: {
    layout: "centered",
    backgrounds: { disable: true },
    controls: {
      matchers: { color: /(background|color)$/i, date: /Date$/i },
    },
    a11y: { test: "todo" },
    options: {
      storySort: {
        order: ["Introducción", "Fundamentos", "Componentes", "Horario", "Páginas"],
      },
    },
  },
};

export default preview;
