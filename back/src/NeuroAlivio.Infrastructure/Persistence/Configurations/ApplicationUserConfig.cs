using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using NeuroAlivio.Infrastructure.Identity;

namespace NeuroAlivio.Infrastructure.Persistence.Configurations;

public class ApplicationUserConfig : IEntityTypeConfiguration<ApplicationUser>
{
    public void Configure(EntityTypeBuilder<ApplicationUser> b)
    {
        b.Property(x => x.NombreCompleto).HasMaxLength(200);
        b.Property(x => x.IcalToken).HasMaxLength(64);
        b.HasIndex(x => x.IcalToken).IsUnique().HasFilter("[IcalToken] IS NOT NULL");
    }
}
