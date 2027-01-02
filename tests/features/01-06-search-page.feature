@smoke @regression @any @theme @a11y
Feature: Vartheme BS5 Rightup - Search page
      As a visitor who searches the site
      I want to see only the filters that have choices
      So that no heading stands above nothing.

  @check @local @development @staging @production
  Scenario: Check that a filter shows its heading only when it has choices
    Given I am an anonymous user
     When I go to "/search?keywords=giraffe"
      And I wait for the text "Date Published" to appear
      And I wait for the text "Content Type" to disappear
     When I go to "/search?keywords=architecture"
      And I wait for the text "Content Type" to appear
