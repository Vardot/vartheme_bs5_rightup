@smoke @regression @any @theme @a11y
Feature: Vartheme BS5 Rightup - Podcasts
      As a visitor who uses the keyboard or a screen reader
      I want to move in an episode and to load more episodes
      So that I can listen to what I want without a mouse.

  @check @local @development @staging @production
  Scenario: Check that the arrow keys move the episode before it plays
    Given I am an anonymous user
     When I go to "/podcasts/last-call/no-straight-walls"
      And I wait until the page is loaded
      And I focus on the element ".audio-player-local__seek"
     Then ".audio-player-local__seek" should have attribute "aria-valuetext" with value "0 seconds of 2 minutes 13 seconds"
     When I press the key "ArrowRight"
     Then ".audio-player-local__seek" should have attribute "aria-valuetext" with value "5 seconds of 2 minutes 13 seconds"
      And ".audio-player-local__time-current" should have text "00:05"

  @check @local @development @staging @production
  Scenario: Check that View More Episodes moves the focus to the first new episode
    Given I am an anonymous user
     When I go to "/podcasts/last-call"
      And I wait until the page is loaded
      And I focus on the element ".view-podcast-episodes .pager__item a"
      And I press the key "Enter"
     Then ".view-podcast-episodes .views-row:nth-child(8) h2 a" should be focused
