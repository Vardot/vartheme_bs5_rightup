@smoke @regression @any @theme @a11y
Feature: Vartheme BS5 Rightup - Share and menu
      As a visitor
      I want to share a page and to open the menu
      So that I can pass on what I read and find the rest of the site.

  @check @local @development @staging @production
  Scenario: Check that the share row copies the address and passes on the title
    Given I am an anonymous user
     When I go to "/podcasts/last-call/no-straight-walls"
      And I wait until the page is loaded
     Then the element ".webshare__item--x a" with the attribute "href" and the value containing "text=No%20Straight%20Walls" should exist
     When I click on the element ".webshare-copy-url"
     Then "#drupal-live-announce" should have text "Link copied to clipboard"

  @check @local @development @staging @production
  Scenario: Check that screen readers hear whether the menu is open
    Given I am an anonymous user
     When I go to "/"
      And I wait until the page is loaded
     Then ".offcanvas-menu__trigger" should have attribute "aria-expanded" with value "false"
     When I click on the element ".offcanvas-menu__trigger"
     Then ".offcanvas-menu__trigger" should have attribute "aria-expanded" with value "true"
      And ".offcanvas-menu__trigger" should have attribute "aria-label" with value "Close menu"
