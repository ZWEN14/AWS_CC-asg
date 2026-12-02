# Student records UI refresh

## School-inspired colours

The latest colour update uses the TAR UMT homepage as a visual reference: primary red `#e30613`, darker hover red `#b72025`, charcoal `#333`, and light neutral surfaces. The name search, sorting, CRUD routes, validation, and database behavior remain the same. This is a presentation update, so the assignment's meaningful enhancement is still the search and sorting controls.

The navigation uses the original `/img/caps.jpeg` graduation photo instead of the temporary X mark.

Reference: https://tarc.edu.my/ and its `assets/css/red.css` stylesheet. This student project does not use the university's logo or claim to be its official website.

This copy keeps the existing Express routes, database code, Secrets Manager setup, and CloudFormation template unchanged. It improves the student-facing pages and adds client-side name sorting and a clear-search control to the existing search feature.

`APP_CHANGES.md` and `changes.patch` describe the earlier application changes. This file describes the additional UI work in this copy.

## Changed files

- `views/nav.html`, `views/home.html`: compact university navigation and clearer landing page.
- `views/supplier-list-all.html`: clearer directory heading, search/sort toolbar, action labels, and mobile table labels.
- `views/supplier-add.html`, `views/supplier-update.html`, `views/supplier-form-fields.html`: clearer form structure and field guidance; existing server-side validation and deletion confirmation remain.
- `public/css/redesign.css`: keeps the add/edit headings, feedback, forms, and delete panel aligned in the centre of the page.
- `views/header.html`, `public/css/redesign.css`: a separate style layer loaded after the original CSS, including mobile record cards.
- `public/js/students.js`: original search now also matches state; adds name A–Z/Z–A sorting and clear-search. These controls only rearrange/filter displayed rows and do not modify the database.

## What to demonstrate

1. Open `/students` and show that the original records are still present.
2. Search by name, city, state, and email. Show an empty result and use Clear search.
3. Sort by name in both directions and verify search still works while sorted.
4. Add, edit, and delete one disposable test student. Cancel the delete dialog once to show it does not delete the record.
5. Submit an empty required field and an invalid email to show validation and feedback.
6. Show the list and form on a narrow/mobile viewport, then capture before/after screenshots for the report.

## Deployment note

The CloudFormation launch template in the companion infrastructure repository clones `GitRepoUrl` when a new EC2 instance starts. Editing this ZIP does not change running AWS instances. Put this code in a repository your group controls, point the stack's `GitRepoUrl` parameter at it, and replace the existing Auto Scaling instances through an instance refresh. Check a CloudFormation change set before a stack update so the RDS instance is not replaced. Wait for healthy ALB targets, then repeat the demo checklist against the ALB URL.

Never commit database passwords or other credentials to this repository.

## Verification completed before packaging

- JavaScript syntax checks passed for `index.js`, the controller, and `public/js/students.js`.
- The existing HTTP smoke test passed for CRUD, invalid inputs, feedback, and unchanged fixture records. It uses an in-memory model, not AWS or RDS.
- A temporary DOM interaction check passed for name sorting, search by state, clear-search, and whitespace-only field validation.
- Browser rendering and the live AWS deployment still need to be checked after deployment.
