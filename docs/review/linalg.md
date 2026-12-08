# Linear Algebra final review

Reference: Gilbert Strang, *Introduction to Linear Algebra* (4th edition section numbers). The midterm covered Chapters 1–3.4. Official final scope (D79, 2026-12-08): Sections 3.5–6.1. Section 6.2 (diagonalization) is excluded. The week 15 lecture covered Section 6.1 (eigenvalues, eigenvectors, characteristic polynomial, trace/determinant checks, singularity, and eigenvalues of matrix powers and shifts).

## Topics and question forms

| Topic | Sections | Exam work |
|---|---|---|
| Independence, basis, dimension | 3.5 | Solve Ax=0; basis from pivot columns; dimensions of matrix spaces |
| Four subspaces | 3.6, 4.1 | Bases, dimensions, orthogonality; test membership in C(A) |
| Line and subspace projections | 4.2 | Normal equations, projection matrix, error orthogonality |
| Least squares | 4.3 | Fit a line; projected values and squared error |
| Orthonormal bases and QR | 4.4 | Gram–Schmidt, QᵀQ=I, norm preservation, back substitution |
| Determinants | 5.1–5.2 | Pivot formula, row exchanges, determinant rules, singular parameter |
| Cofactors, inverse, Cramer | 5.2–5.3 | Sparse expansion; A⁻¹=Cᵀ/det A; replace columns to solve Ax=b |
| Geometry, checked through W14 | 5.3 | Parallelogram and triangle area; cross product; signed triple product; box volume; coplanarity |
| Eigenvalues and eigenvectors (W15) | 6.1 | Characteristic polynomial, eigenspace bases, trace/det checks, singularity, eigenvalues of $A^2$ and $A+cI$ |

## Week 14 geometry

For planar edge vectors (a,b) and (c,d), the parallelogram area is |ad−bc|. A triangle has half that area. For three arbitrary planar vertices, translate the first vertex to the origin and use the two edge vectors, or use the 3×3 determinant with a final column of ones.

In three dimensions, u×v is a vector perpendicular to both u and v. Its length is the parallelogram area. Reversing the inputs reverses the vector. The scalar (u×v)·w equals the determinant with rows u, v, w. Its absolute value is the box volume. A zero triple product means the three vectors are coplanar.

The existing geometry template already covered triangle area, cross product, triple product, box volume, and coplanarity. D78 adds a direct 2×2 determinant for the parallelogram built from the same triangle edges. It keeps the question's 45 points. The independent oracle reads the printed vertices and vectors. It checks areas with a Gram determinant and volumes with a permutation sum. Mutations change printed results and must fail those checks.

## Exlab exam

Each exam has 5 questions, 200 points, and 120 minutes.

| Slot | Points | Forms |
|---|---|---|
| 1 | 35 | Independence, determinant, or eigenvalues |
| 2 | 50 | Four subspaces |
| 3 | 30 | Line projection or Cramer |
| 4 | 40 | Plane projection or Gram–Schmidt |
| 5 | 45 | Least squares or determinant geometry |

These are original practice exams, not the lecturer's exam. Per D79 (2026-12-08), the eigenvalue question stays strictly within Section 6.1 and drops Section 6.2 diagonalization.

## Review order

Review subspaces and projections, then QR, determinants and Cramer. For week 14, practice translated triangles, negative signed determinants, and flat boxes. Finish with eigenvalue work already in the bank and a full 120-minute exam. Check each failed calculation against its defining identity.
