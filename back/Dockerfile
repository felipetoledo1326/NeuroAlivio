# API de NeuroAlivio (.NET 8). Contexto de build: la carpeta back/.
#   docker build -t neuroalivio-api back
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY global.json* Directory.Build.props NeuroAlivio.sln ./
COPY src/ src/
RUN dotnet publish src/NeuroAlivio.Api/NeuroAlivio.Api.csproj -c Release -o /app --no-self-contained

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app
COPY --from=build /app .
# Usuario sin privilegios; el puerto lo toma de PORT si la plataforma lo define (Render, Railway…), si no 8080.
RUN useradd --system --uid 10001 neuroalivio && mkdir -p /app/logs && chown -R neuroalivio /app/logs
USER neuroalivio
ENV ASPNETCORE_ENVIRONMENT=Production \
    Database__Provider=Postgres \
    Database__MigrarAlIniciar=true
EXPOSE 8080
ENTRYPOINT ["sh", "-c", "ASPNETCORE_URLS=http://+:${PORT:-8080} exec dotnet NeuroAlivio.Api.dll"]
