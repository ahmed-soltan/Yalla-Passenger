/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',

  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],

  presets: [require('nativewind/preset')],

  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',

        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',

        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
          light: 'hsl(var(--primary-light))',
          soft: 'hsl(var(--primary-soft))',
        },
        peach: 'hsl(var(--peach))',
        teal: {
          DEFAULT: 'hsl(var(--teal))',
          dark: 'hsl(var(--teal-dark))',
        },
        surface: {
          DEFAULT: 'hsl(var(--surface))',
          raised: 'hsl(var(--surface-raised))',
        },
        'on-primary-glass': 'hsl(var(--on-primary-glass))',
        'success-bg': 'hsl(var(--success-bg))',
        brand: {
          primary: 'hsl(var(--brand-primary))',
          'primary-light': 'hsl(var(--brand-primary-light))',
          peach: 'hsl(var(--brand-peach))',
          teal: 'hsl(var(--brand-teal))',
          'teal-dark': 'hsl(var(--brand-teal-dark))',
          dark: 'hsl(var(--brand-dark))',
          background: 'hsl(var(--brand-background))',
          surface: 'hsl(var(--brand-surface))',
          'surface-raised': 'hsl(var(--brand-surface-raised))',
          line: 'hsl(var(--brand-line))',
          text: 'hsl(var(--brand-text))',
          muted: 'hsl(var(--brand-muted))',
          'on-primary': 'hsl(var(--brand-on-primary))',
          'on-primary-glass': 'hsl(var(--brand-on-primary-glass))',
          success: 'hsl(var(--brand-success))',
          'success-bg': 'hsl(var(--brand-success-bg))',
        },

        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },

        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },

        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },

        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },

        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },

        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },

        success: {
          DEFAULT: 'hsl(var(--success))',
          foreground: 'hsl(var(--success-foreground))',
        },

        warning: {
          DEFAULT: 'hsl(var(--warning))',
          foreground: 'hsl(var(--warning-foreground))',
        },
      },

      fontFamily: {
        cairo: 'var(--font-cairo)',
        'cairo-medium': 'var(--font-cairo-medium)',
        'cairo-semibold': 'var(--font-cairo-semibold)',
        'cairo-bold': 'var(--font-cairo-bold)',
      },

      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },

      borderWidth: {
        hairline: require('nativewind/theme').hairlineWidth(),
      },
    },
  },

  plugins: [require('tailwindcss-animate')],
};
