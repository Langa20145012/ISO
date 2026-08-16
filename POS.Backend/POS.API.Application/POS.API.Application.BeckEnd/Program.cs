using POS.API.Application.BeckEnd.Common;
using POS.API.Application.BeckEnd.Data;
using POS.API.Application.BeckEnd.Hubs;
using POS.API.Application.BeckEnd.Messaging.Management.Service;
using POS.API.Application.BeckEnd.Models;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.OpenApi;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using Scalar.AspNetCore;
using System.Text;
using System.IdentityModel.Tokens.Jwt;

var builder = WebApplication.CreateBuilder(args);

// Increase Kestrel limits for file uploads (30MB)
builder.WebHost.ConfigureKestrel(options =>
{
    options.Limits.MaxRequestBodySize = 31_457_280; // 30MB
});

// Add services to the container.
builder.Services.AddCors();
builder.Services.AddSignalR();

builder.Services.AddDbContext<ApplicationdbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.Configure<JwtOptions>(builder.Configuration.GetSection("ApiSettings"));

JwtSecurityTokenHandler.DefaultInboundClaimTypeMap.Clear();

var secret = "UMABONA INTO ACABANGE UKUTHI OMUNYE UMUNT AYIMUFANELE";
var key = Encoding.UTF8.GetBytes(secret);

builder.Services.AddIdentity<ApplicationUser, Microsoft.AspNetCore.Identity.IdentityRole>(
    options =>
    {
        options.Tokens.PasswordResetTokenProvider = TokenOptions.DefaultProvider;
    })
    .AddEntityFrameworkStores<ApplicationdbContext>().AddDefaultTokenProviders();

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
}).AddJwtBearer(u =>
{
    u.RequireHttpsMetadata = false;
    u.SaveToken = true;
    u.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(key),
        ValidateIssuer = false,
        ValidateAudience = false,
        ValidateLifetime = true,
        ClockSkew = TimeSpan.Zero,
        RoleClaimType = System.Security.Claims.ClaimTypes.Role,
        NameClaimType = System.Security.Claims.ClaimTypes.Name,
    };
});

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
    });
builder.Services.AddScoped<IJwtTokenGenerator, JwtTokenGenerator>();
builder.Services.AddScoped<ICommunicationDetailService, CommunicationService>();
builder.Services.AddScoped<ILoanApplicationDetailService, LoanApplicationService>();
builder.Services.AddScoped<IInvoiceApplicationDetailService, InvoiceApplicationService>();
builder.Services.AddScoped<IEmailSender, SmtpEmailSender>();
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<POS.API.Application.BeckEnd.Service.ITenantService, POS.API.Application.BeckEnd.Service.TenantService>();

builder.Services.AddHttpClient("Communication", client =>
{
    client.BaseAddress = new Uri(builder.Configuration.GetSection("CommunicationApi:BaseUrl").Value!);
});
builder.Services.AddHttpClient("LoanApplication", client =>
{
    client.BaseAddress = new Uri(builder.Configuration.GetSection("LoanApplicationApi:BaseUrl").Value!);
});
builder.Services.AddHttpClient("InvoiceApplication", client =>
{
    client.BaseAddress = new Uri(builder.Configuration.GetSection("InvoiceApplicationApi:BaseUrl").Value!);
});

builder.Services.AddOpenApi(options =>
{
    options.AddDocumentTransformer<BearerSecuritySchemeTransformer>();
});

var app = builder.Build();

// Configure the HTTP request pipeline.
app.UseCors(o => o.SetIsOriginAllowed(origin => true).AllowAnyMethod().AllowAnyHeader().AllowCredentials());

app.Use(async (context, next) =>
{
    await next();
    if (context.Response.StatusCode == 401 || context.Response.StatusCode == 403)
    {
        Console.WriteLine($"[AUTH-DEBUG] {context.Response.StatusCode} for {context.Request.Method} {context.Request.Path}");
        var authHeader = context.Request.Headers["Authorization"].ToString();
        Console.WriteLine($"[AUTH-DEBUG] Auth Header: {(string.IsNullOrEmpty(authHeader) ? "MISSING" : authHeader.Substring(0, Math.Min(authHeader.Length, 20)) + "...")}");

        if (context.User.Identity?.IsAuthenticated == true)
        {
            Console.WriteLine($"[AUTH-DEBUG] User: {context.User.Identity.Name}");
            foreach (var claim in context.User.Claims)
            {
                Console.WriteLine($"[AUTH-DEBUG] Claim: {claim.Type} = {claim.Value}");
            }
        }
    }
});

app.UseHttpsRedirection();
app.UseStaticFiles();

app.MapOpenApi();
app.MapScalarApiReference();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
app.MapHub<ChatHub>("/chathub");

// Auto-apply pending EF Core migrations on startup
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ApplicationdbContext>();
    try
    {
        db.Database.Migrate();
    }
    catch (Exception ex)
    {
        Console.WriteLine($"[MIGRATION] Migration failed: {ex.Message}");
    }
}

app.Run();

internal sealed class BearerSecuritySchemeTransformer(Microsoft.AspNetCore.Authentication.IAuthenticationSchemeProvider authenticationSchemeProvider) : IOpenApiDocumentTransformer
{
    public async Task TransformAsync(OpenApiDocument document, OpenApiDocumentTransformerContext context, CancellationToken cancellationToken)
    {
        var authenticationSchemes = await authenticationSchemeProvider.GetAllSchemesAsync();
        if (authenticationSchemes.Any(authScheme => authScheme.Name == JwtBearerDefaults.AuthenticationScheme))
        {
            var requirement = new Dictionary<string, IOpenApiSecurityScheme>
            {
                [JwtBearerDefaults.AuthenticationScheme] = new OpenApiSecurityScheme
                {
                    Type = SecuritySchemeType.Http,
                    Scheme = "bearer",
                    In = ParameterLocation.Header,
                    BearerFormat = "JWT",
                }
            };

            document.Components ??= new OpenApiComponents();
            document.Components.SecuritySchemes = requirement;
        }

        document.Info = new()
        {
            Title = "API",
            Version = "v1",
            Description = "Laqhasha Investments - Shabangu POS ASP.NET Core Web API",
        };
    }
}
