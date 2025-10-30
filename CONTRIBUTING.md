# Contributing to FlowScriber

Thank you for your interest in contributing to FlowScriber!

## Development Setup

### Prerequisites

- macOS 10.15+
- Python 3.12
- uv (Python package manager)

### Setup

```bash
# Clone the repository
git clone <repository-url>
cd auto-screenshot-capture

# Install dependencies
uv sync

# Run the application
uv run python src/main.py
```

## Development Workflow

This project follows **SPEC-driven development**.

### 1. Create a SPEC

Before implementing a feature or fix, create a SPEC in `.kiro/specs/`:

```bash
mkdir -p .kiro/specs/YYYYMMDD-HHMM_feature-name
```

Create the following files:
- `requirements.md` - Feature requirements
- `design.md` - Technical design
- `tasks.md` - Implementation checklist
- `notes.md` - Development log

### 2. Implement

Follow the tasks in `tasks.md` and update the checklist as you progress.

Record discoveries and problem-solving processes in `notes.md`.

### 3. Commit

Use conventional commits:

```bash
✨ feat(scope): description     # New feature
🐛 fix(scope): description      # Bug fix
♻️ refactor(scope): description # Code restructuring
📚 docs(scope): description     # Documentation updates
🔧 config(scope): description   # Configuration changes
🔒 spec(scope): description     # SPEC files update
```

### 4. Close SPEC

When the feature is complete:

1. Create `report.md` summarizing the implementation
2. Move SPEC to `.kiro/specs/closed/YYYYMMDD_username/`
3. Commit with the SPEC reference

## Code Style

- Follow PEP 8
- Use type hints where appropriate
- Add docstrings to classes and functions
- Keep functions small and focused

## Testing

Currently, testing is manual. Please test the following:

- [ ] Recording starts and stops correctly
- [ ] Screenshots are extracted at click points
- [ ] Video player works (play/pause/seek)
- [ ] PowerPoint generation works
- [ ] Project management (create/open/delete/rename)

## Pull Request Process

1. Create a SPEC for your changes
2. Implement following the SPEC
3. Update documentation if needed
4. Test thoroughly
5. Submit a pull request with SPEC reference

## Questions?

Feel free to open an issue for questions or discussions.
