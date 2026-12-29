Package installation (Linux x64)
1. Verify the SHA256 checksum and extract the archive.
2. Install ASP.NET Core Runtime 8 and use an isolated MySQL 8 instance.
3. Set ConnectionStrings__DefaultConnection and B10__TestKeyV1 outside the package.
4. From the extracted directory run dotnet Psychologist_nearby.dll.
5. Check the START and DB messages and open the local site.
Never use production credentials or data for the lab.

For a new empty isolated MySQL database, initialize its schema from schema.sql included in the package. Existing databases must not be overwritten.
