# Contributing to Renexus

Thank you for your interest in contributing to Renexus! This document outlines the guidelines for contributing to the project.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Commit Message Standards](#commit-message-standards)
- [Pull Request Process](#pull-request-process)
- [Code Style](#code-style)
- [Testing](#testing)
- [Documentation](#documentation)

## Code of Conduct

This project adheres to a Code of Conduct that all contributors are expected to follow. Please read and understand it before contributing.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/your-username/renexus.git`
3. Add the upstream remote: `git remote add upstream https://github.com/original-org/renexus.git`
4. Install dependencies: `yarn install`
5. Create a new branch for your feature: `git checkout -b feature/your-feature-name`

## Development Workflow

1. Make sure you're working on the latest version: `git pull upstream main`
2. Create a new branch for your feature: `git checkout -b feature/your-feature-name`
3. Make your changes
4. Run tests to ensure everything works: `yarn test`
5. Commit your changes (see commit message standards below)
6. Push to your fork: `git push origin feature/your-feature-name`
7. Open a pull request against the `dev` branch

## Commit Message Standards

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification for commit messages. This leads to more readable messages that are easy to follow when looking through the project history.

### Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- **feat**: A new feature
- **fix**: A bug fix
- **docs**: Documentation only changes
- **style**: Changes that do not affect the meaning of the code (white-space, formatting, etc)
- **refactor**: A code change that neither fixes a bug nor adds a feature
- **perf**: A code change that improves performance
- **test**: Adding missing tests or correcting existing tests
- **chore**: Changes to the build process or auxiliary tools and libraries

### Scope

The scope is optional and should be the name of the package affected (e.g., `api`, `web`, `ui`, etc.).

### Subject

The subject contains a succinct description of the change:
- Use the imperative, present tense: "change" not "changed" nor "changes"
- Don't capitalize the first letter
- No dot (.) at the end

### Examples

```
feat(auth): add ability to login with Google

fix(api): prevent crash when request headers are missing

docs(readme): update installation instructions

refactor(ui): reorganize Button component props
```

## Pull Request Process

1. Ensure all tests pass
2. Update documentation if necessary
3. The PR should be related to a specific issue
4. Fill out the PR template completely
5. Request review from at least one maintainer
6. Wait for approval before merging

## Code Style

- We use ESLint for JavaScript/TypeScript linting
- We use Prettier for code formatting
- Run `yarn lint` to check your code
- Run `yarn format` to automatically format your code

## Testing

- Write tests for all new features and bug fixes
- Ensure all tests pass before submitting a PR
- Run tests with `yarn test`

## Documentation

- Update documentation for any changes to the public API
- Document new features and changes in behavior
- Keep README and other documentation up to date 