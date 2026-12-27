# Changesets

For changes that should ship in a new version of react-tabs, run `pnpm changeset`, choose `patch`, `minor`, or `major`, and write a short entry for the changelog. Commit the generated file with your pull request.

When changesets reach `main`, the release workflow opens or updates a release pull request. Review the version bump, changelog, and PR checks before merging. The resulting push to `main` publishes the new version to npm and creates a GitHub release.

The release workflow passes the `CHANGESETS_TOKEN` Actions secret to Changesets so CI runs automatically on release pull requests. The bot account needs Write access to `reactjs/react-tabs`. For a fine-grained token, select only this repository and grant read and write access to Contents and Pull requests.

If you run `pnpm changeset version` locally, set `GITHUB_TOKEN` for changelog links and contributor credits. Publishing uses npm trusted publishing, which must authorize `release.yml` for react-tabs.
