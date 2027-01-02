@smoke @regression @any @theme
Feature: Vartheme BS5 Rightup - Newsletter boxes
      As a visitor of a page with two newsletter boxes
      I want only the box I use to answer
      So that I know what I sent, and the address is stored once.

  @check @local @development @staging @production
  Scenario: Check that an empty lower box marks only itself
    Given I am an anonymous user
     When I go to "/culture"
      And I wait until the page is loaded
      And I click on the element "#edit-actions-submit--2"
     Then "#edit-email--2.is-invalid" should be in the viewport
      And "#edit-email.is-invalid" should have a count of 0
