[![Varbase](https://raw.githubusercontent.com/Vardot/varbase/11.0.x/images/varbase-logo.png)](https://www.drupal.org/project/varbase)

# Vartheme BS5 Rightup
[![pipeline status](https://git.drupalcode.org/project/vartheme_bs5_rightup/badges/1.0.x/pipeline.svg)](https://git.drupalcode.org/project/vartheme_bs5_rightup/-/pipelines)
[![Vartheme BS5 Rightup](https://img.shields.io/gitlab/v/tag/project%2Fvartheme_bs5_rightup?gitlab_url=https%3A%2F%2Fgit.drupalcode.org&filter=1.0.*&sort=semver&label=Vartheme%20BS5%20Rightup&labelColor=001d38&color=0d6efc&style=flat-square)](https://git.drupalcode.org/project/vartheme_bs5_rightup/-/tags)
[![Automated Functional Testing](https://git.drupalcode.org/project/varbase_project/badges/11.0.x/pipeline.svg)](https://git.drupalcode.org/project/varbase_project/-/pipelines)

> **1.1.x is the Drupal 12 line** (`1.1.x-dev`, no release yet). It supports Drupal 12 only. Drupal 11 sites update to 1.0.x first, upgrade to Drupal 12, then move to 1.1.x.

The Bootstrap 5 front-end theme for the Rightup media, news and magazine site template, with its own design system.

A new generation of theming based on **Bootstrap 5**, **Single Directory Components (SDC)** with **Drupal**, and **UI Patterns** `~2.0`.


# Installation
Require the theme in a Drupal
```
composer require 'drupal/vartheme_bs5_rightup:~1.0.0'
```

## Content Security Policy
The footer Copy link runs through htmx `hx-on`, which uses eval. A site that enables a strict
Content Security Policy needs `'unsafe-eval'` in `script-src` for it to work.

## Email logo
`logo-email.png` is `logo.svg` as a 123×73 PNG, for HTML emails. Many email clients (Gmail,
Outlook) do not show SVG images, so a PNG is needed there. It keeps the site logo's displayed size
because the email template sets no width on the logo. The Rightup points the Easy Email Theme
logo at it.

## Right-to-left languages
Pages follow the direction of their language. Add a language such as Arabic at
Configuration > Regional and language > Languages, and its pages are drawn from right to left:
layout, spacing, arrows, sliders and tabs, with an Arabic font. There is nothing to switch on in
the theme. Place the core "Language switcher" block to let visitors change the language.

In custom SCSS write left and right as usual. The build turns them into the start and end of the
text, and mirrors what is left. Put `/* rtl:ignore */` before a declaration that must not turn.

## Compile custom styling
Uses [Webpack](https://webpack.js.org) to compile and
bundle SASS and JS.

#### Step 1

Make sure you have Node and npm installed.
You can read a guide on how to install node here:
https://docs.npmjs.com/getting-started/installing-node

If you prefer to use [Yarn](https://yarnpkg.com) instead of npm, install Yarn by
following the guide [here](https://yarnpkg.com/getting-started/install).

#### Step 2

Go to the root of the theme and run the following commands: `yarn install`.

#### Step 3
Initialize the theme with latest Bootstrap 5 version

```
yarn theme:init
```

#### Step 4

Run the following command to compile Sass

```
yarn theme:build
```

Run the following to build components for custom components
```
yarn components:build
```
