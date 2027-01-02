@smoke @regression @any @theme @a11y
Feature: Vartheme BS5 Rightup - Icons
      As a visitor who uses a screen reader
      I want the icons left out of the names of buttons and links
      So that I hear "View Show Last Call" and not an unknown character before it.

  @check @local @development @staging @production
  Scenario Outline: Check that every icon is hidden from screen readers on <path>
    Given I am an anonymous user
     When I go to "<path>"
      And I wait until the page is loaded
     Then "i.bi" should be attached
      And "i.bi:not([aria-hidden='true'], [aria-hidden='true'] *)" should have a count of 0

    Examples:
      | path      |
      | /         |
      | /news     |
      | /podcasts |

  @check @local @development @staging @production
  Scenario: Check that a button with an icon keeps its plain name
    Given I am an anonymous user
     When I go to "/podcasts"
      And I wait until the page is loaded
     Then the "View Show Last Call" link should be visible

  @check @local @development @staging @production
  Scenario: Check that the icon font loads only once
    Given I am an anonymous user
      And I start recording network requests
     When I am on the homepage
     Then a request to "bootstrap-icons.woff2" should have been made
      And no request to "bootstrap-icons.woff2?$" should have been made
